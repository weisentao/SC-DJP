import assert from "node:assert/strict";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.js";
import { JsonStore } from "../src/store.js";

let server;
let baseUrl;
let testStore;

before(async () => {
  const file = path.join(os.tmpdir(), `worker-stats-api-http-${Math.random().toString(36).slice(2)}.json`);
  testStore = new JsonStore(file);
  testStore.reset();
  server = http.createServer(createApp({ store: testStore }));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  testStore.reset();
});

test("health endpoint is public", async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.status, "ok");

  const apiResponse = await fetch(`${baseUrl}/api/health`);
  const apiBody = await apiResponse.json();

  assert.equal(apiResponse.status, 200);
  assert.equal(apiBody.success, true);
  assert.equal(apiBody.data.status, "ok");
});

test("business endpoints require authentication", async () => {
  const response = await fetch(`${baseUrl}/api/workshops`);
  const body = await response.json();

  assert.equal(response.status, 401);
  assert.equal(body.success, false);
  assert.equal(body.error.code, "UNAUTHENTICATED");
});

test("production mode ignores header-based debug identity", async () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    const file = path.join(os.tmpdir(), `worker-stats-api-prod-${Math.random().toString(36).slice(2)}.json`);
    const isolatedStore = new JsonStore(file);
    isolatedStore.reset();
    const prodServer = http.createServer(createApp({ store: isolatedStore }));
    await new Promise((resolve) => prodServer.listen(0, "127.0.0.1", resolve));
    const address = prodServer.address();
    const prodBaseUrl = `http://127.0.0.1:${address.port}`;

    const response = await fetch(`${prodBaseUrl}/api/workshops`, {
      headers: { "x-user-id": "usr-admin" }
    });
    const body = await response.json();

    await new Promise((resolve) => prodServer.close(resolve));
    assert.equal(response.status, 401);
    assert.equal(body.error.code, "UNAUTHENTICATED");
  } finally {
    if (previous === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = previous;
    }
  }
});

test("login token can read base data", async () => {
  const login = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "Admin@123456" })
  });
  const loginBody = await login.json();

  assert.equal(login.status, 200);
  assert.ok(loginBody.data.token);

  const workshops = await fetch(`${baseUrl}/api/workshops`, {
    headers: { authorization: `Bearer ${loginBody.data.token}` }
  });
  const workshopsBody = await workshops.json();

  assert.equal(workshops.status, 200);
  assert.ok(Array.isArray(workshopsBody.data));
  assert.ok(workshopsBody.data.length >= 1);
});

test("public registration creates scoped user and returns login token", async () => {
  const options = await fetch(`${baseUrl}/api/auth/register-options`);
  const optionsBody = await options.json();

  assert.equal(options.status, 200);
  assert.ok(optionsBody.data.roles.some((role) => role.value === "worker"));
  assert.ok(optionsBody.data.workers.some((worker) => worker.id === "wrk-0101002"));

  const username = `worker_reg_${Date.now()}`;
  const registered = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username,
      password: "Worker@654321",
      displayName: "Registered Worker",
      role: "worker",
      workerId: "wrk-0101002"
    })
  });
  const registeredBody = await registered.json();

  assert.equal(registered.status, 201);
  assert.ok(registeredBody.data.token);
  assert.equal(registeredBody.data.user.username, username);
  assert.deepEqual(registeredBody.data.user.roles, ["worker"]);
  assert.equal(registeredBody.data.user.workerId, "wrk-0101002");
  assert.equal(registeredBody.data.user.teamId, "team-0101");
  assert.equal(registeredBody.data.user.workshopId, "wsp-01");
  assert.equal(registeredBody.data.user.passwordHash, undefined);

  const duplicate = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username,
      password: "Worker@654321",
      displayName: "Duplicate Worker",
      role: "worker",
      workerId: "wrk-0101002"
    })
  });
  const duplicateBody = await duplicate.json();
  assert.equal(duplicate.status, 409);
  assert.equal(duplicateBody.error.code, "USERNAME_EXISTS");

  const token = await loginToken(username, "Worker@654321");
  const me = await getJson("/api/auth/me", token);
  assert.equal(me.status, 200);
  assert.equal(me.body.data.user.username, username);
});

test("worker code is generated and cannot be supplied or changed", async () => {
  const adminToken = await loginToken("admin", "Admin@123456");

  const manualCode = await postJson("/api/workers", adminToken, {
    code: "0199001",
    name: "Manual Code Worker",
    teamId: "team-0101"
  });
  assert.equal(manualCode.status, 400);
  assert.equal(manualCode.body.error.code, "VALIDATION_ERROR");

  const created = await postJson("/api/workers", adminToken, {
    name: "Generated Code Worker",
    teamId: "team-0101",
    wageType: "piece",
    pieceUnitPrice: 1.3,
    hourlyRate: 20
  });
  assert.equal(created.status, 201);
  assert.match(created.body.data.code, /^0101\d{3}$/);

  const changed = await fetch(`${baseUrl}/api/workers/${created.body.data.id}`, {
    method: "PATCH",
    headers: {
      authorization: `Bearer ${adminToken}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ code: "0101999" })
  });
  const changedBody = await changed.json();
  assert.equal(changed.status, 400);
  assert.equal(changedBody.error.code, "VALIDATION_ERROR");
});

test("role and data-scope checks deny cross-workshop writes", async () => {
  const managerToken = await loginToken("manager01", "Manager@123456");

  const deniedWorkshop = await postJson("/api/workshops", managerToken, {
    code: "09",
    name: "Denied Workshop"
  });
  assert.equal(deniedWorkshop.status, 403);
  assert.equal(deniedWorkshop.body.error.code, "FORBIDDEN");

  const deniedTeam = await postJson("/api/teams", managerToken, {
    code: "09",
    name: "Cross Workshop Team",
    workshopId: "wsp-02"
  });
  assert.equal(deniedTeam.status, 403);
  assert.equal(deniedTeam.body.error.code, "DATA_SCOPE_DENIED");
});

test("failed logins are written to audit logs", async () => {
  const failed = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "bad-password" })
  });
  assert.equal(failed.status, 401);

  const adminToken = await loginToken("admin", "Admin@123456");
  const logs = await fetch(`${baseUrl}/api/audit-logs?module=auth&action=login`, {
    headers: { authorization: `Bearer ${adminToken}` }
  });
  const logsBody = await logs.json();
  assert.equal(logs.status, 200);
  assert.ok(logsBody.data.some((log) => log.result === "failure" && log.afterData.username === "admin"));
});

test("work record API allows duplicate reporting and enforces two-level approval before statistics", async () => {
  const workerToken = await loginToken("worker0101002", "Worker@123456");
  const leaderToken = await loginToken("leader0101", "Leader@123456");
  const managerToken = await loginToken("manager01", "Manager@123456");
  const payload = {
    workerId: "wrk-0101002",
    workType: "piece",
    workDate: new Date().toISOString().slice(0, 10),
    shift: "day",
    workshopId: "wsp-01",
    teamId: "team-0101",
    processId: "proc-cut",
    completedQty: 100,
    qualifiedQty: 90
  };

  const first = await postJson("/api/work-records", workerToken, payload);
  const second = await postJson("/api/work-records", workerToken, payload);
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.notEqual(first.body.data.id, second.body.data.id);
  assert.equal(first.body.data.status, "pending_team_review");

  const beforeApproval = await getJson("/api/statistics/work-records", managerToken);
  assert.equal(beforeApproval.status, 200);
  assert.equal(beforeApproval.body.data.totals.recordCount, 0);

  const teamApproved = await postJson(`/api/work-records/${first.body.data.id}/team-review`, leaderToken, {
    action: "approve",
    opinion: "ok"
  });
  assert.equal(teamApproved.status, 200);
  assert.equal(teamApproved.body.data.status, "pending_workshop_review");

  const workshopApproved = await postJson(`/api/work-records/${first.body.data.id}/workshop-review`, managerToken, {
    action: "approve",
    opinion: "ok"
  });
  assert.equal(workshopApproved.status, 200);
  assert.equal(workshopApproved.body.data.status, "effective");

  const afterApproval = await getJson("/api/statistics/work-records", managerToken);
  assert.equal(afterApproval.status, 200);
  assert.equal(afterApproval.body.data.totals.recordCount, 1);
  assert.equal(afterApproval.body.data.totals.qualifiedQty, 90);
});

test("mobile QR parse returns structured fields and canonical status mapping", async () => {
  const workerToken = await loginToken("worker0101002", "Worker@123456");

  const parsed = await postJson("/api/work-records/qr/parse", workerToken, {
    code: "worker=0101002;process=CUT;shift=day;date=2026-05-13"
  });
  assert.equal(parsed.status, 200);
  assert.equal(parsed.body.data.valid, true);
  assert.equal(parsed.body.data.fields.workerId, "wrk-0101002");
  assert.equal(parsed.body.data.fields.processId, "proc-cut");
  assert.equal(parsed.body.data.fields.shift, "day");

  const statuses = await getJson("/api/work-records/status-options", workerToken);
  assert.equal(statuses.status, 200);
  assert.ok(statuses.body.data.canonical.includes("pending_team_review"));
  assert.ok(statuses.body.data.legacyMapping.some((item) => item.legacy === "team_pending" && item.canonical === "pending_team_review"));
  assert.equal(statuses.body.data.mobileAliases.supervisor_pending, "pending_workshop_review");
});

test("mobile QR parse reports expired codes, disabled workers, and inactive processes", async () => {
  const adminToken = await loginToken("admin", "Admin@123456");
  const workerToken = await loginToken("worker0101002", "Worker@123456");

  const expired = await postJson("/api/work-records/qr/parse", workerToken, {
    code: "worker=0101002;process=CUT;shift=day;exp=2020-01-01T00:00:00.000Z"
  });
  assert.equal(expired.status, 200);
  assert.equal(expired.body.data.valid, false);
  assert.ok(expired.body.data.errors.some((error) => error.code === "QR_EXPIRED"));

  const disabledWorker = await postJson("/api/workers", adminToken, {
    name: "Disabled QR Worker",
    teamId: "team-0101",
    wageType: "piece",
    pieceUnitPrice: 1.3,
    hourlyRate: 20,
    status: "disabled"
  });
  assert.equal(disabledWorker.status, 201);

  const inactiveProcess = await postJson("/api/processes", adminToken, {
    code: "PACK",
    name: "Packing",
    workshopIds: ["wsp-01"],
    pieceUnitPrice: 1,
    standardHours: 0.1,
    status: "inactive"
  });
  assert.equal(inactiveProcess.status, 201);

  const invalid = await postJson("/api/work-records/qr/parse", adminToken, {
    code: `worker=${disabledWorker.body.data.code};process=${inactiveProcess.body.data.code};shift=day`
  });
  assert.equal(invalid.status, 200);
  assert.equal(invalid.body.data.valid, false);
  assert.ok(invalid.body.data.errors.some((error) => error.code === "WORKER_DISABLED"));
  assert.ok(invalid.body.data.errors.some((error) => error.code === "PROCESS_INACTIVE"));
});

test("mobile offline sync is idempotent and overwrites latest pending submission", async () => {
  const workerToken = await loginToken("worker0101002", "Worker@123456");
  const payload = offlinePieceRecord({
    clientRecordId: "mobile-local-001",
    completedQty: 100,
    qualifiedQty: 80
  });

  const created = await postJson("/api/mobile/work-records/sync", workerToken, { batchId: "batch-001", records: [payload] });
  assert.equal(created.status, 200);
  assert.equal(created.body.data.status, "success");
  assert.equal(created.body.data.summary.createdCount, 1);
  const recordId = created.body.data.results[0].serverRecord.id;
  const version = created.body.data.results[0].serverRecord.version;

  const replay = await postJson("/api/mobile/work-records/sync", workerToken, { batchId: "batch-002", records: [payload] });
  assert.equal(replay.status, 200);
  assert.equal(replay.body.data.summary.duplicateCount, 1);
  assert.equal(replay.body.data.results[0].code, "IDEMPOTENT_REPLAY");
  assert.equal(replay.body.data.results[0].serverRecord.id, recordId);
  assert.equal(replay.body.data.results[0].serverRecord.version, version);

  const updated = await postJson("/api/mobile/work-records/sync", workerToken, {
    batchId: "batch-003",
    records: [offlinePieceRecord({ clientRecordId: "mobile-local-001", completedQty: 100, qualifiedQty: 95 })]
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.summary.updatedCount, 1);
  assert.equal(updated.body.data.results[0].serverRecord.id, recordId);
  assert.equal(updated.body.data.results[0].serverRecord.qualifiedQty, 95);
  assert.equal(updated.body.data.results[0].serverRecord.version, version + 1);
  assert.equal(updated.body.data.results[0].serverRecord.status, "pending_team_review");
});

test("mobile offline sync returns conflict after reviewed records and denies proxy submission outside worker scope", async () => {
  const workerToken = await loginToken("worker0101002", "Worker@123456");
  const leaderToken = await loginToken("leader0101", "Leader@123456");
  const managerToken = await loginToken("manager01", "Manager@123456");

  const synced = await postJson("/api/mobile/work-records/sync", workerToken, {
    records: [offlinePieceRecord({ clientRecordId: "mobile-local-locked", completedQty: 100, qualifiedQty: 80 })]
  });
  assert.equal(synced.status, 200);
  const recordId = synced.body.data.results[0].serverRecord.id;

  const teamApproved = await postJson(`/api/work-records/${recordId}/team-review`, leaderToken, {
    action: "approve",
    opinion: "ok"
  });
  assert.equal(teamApproved.status, 200);
  const finalApproved = await postJson(`/api/work-records/${recordId}/workshop-review`, managerToken, {
    action: "approve",
    opinion: "ok"
  });
  assert.equal(finalApproved.status, 200);
  assert.equal(finalApproved.body.data.status, "effective");

  const conflict = await postJson("/api/mobile/work-records/sync", workerToken, {
    records: [offlinePieceRecord({ clientRecordId: "mobile-local-locked", completedQty: 100, qualifiedQty: 99 })]
  });
  assert.equal(conflict.status, 200);
  assert.equal(conflict.body.data.status, "failed");
  assert.equal(conflict.body.data.summary.conflictCount, 1);
  assert.equal(conflict.body.data.results[0].code, "SERVER_RECORD_LOCKED");
  assert.ok(conflict.body.data.results[0].differenceFields.some((item) => item.field === "qualifiedQty"));
  assert.ok(conflict.body.data.results[0].allowedActions.includes("create_change_request"));

  const denied = await postJson("/api/mobile/work-records/sync", workerToken, {
    records: [offlinePieceRecord({ clientRecordId: "mobile-local-denied", workerId: "wrk-0101001" })]
  });
  assert.equal(denied.status, 200);
  assert.equal(denied.body.data.summary.failureCount, 1);
  assert.equal(denied.body.data.results[0].code, "FORBIDDEN");
});

const loginToken = async (username, password) => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  return body.data.token;
};

const postJson = async (pathName, token, payload) => {
  const response = await fetch(`${baseUrl}${pathName}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  return {
    status: response.status,
    body: await response.json()
  };
};

const getJson = async (pathName, token) => {
  const response = await fetch(`${baseUrl}${pathName}`, {
    headers: { authorization: `Bearer ${token}` }
  });
  return {
    status: response.status,
    body: await response.json()
  };
};

const offlinePieceRecord = (overrides = {}) => ({
  clientRecordId: `mobile-${Math.random().toString(36).slice(2)}`,
  workerId: "wrk-0101002",
  workType: "piece",
  workDate: "2026-05-13",
  shift: "day",
  workshopId: "wsp-01",
  teamId: "team-0101",
  processId: "proc-cut",
  completedQty: 100,
  qualifiedQty: 80,
  ...overrides
});
