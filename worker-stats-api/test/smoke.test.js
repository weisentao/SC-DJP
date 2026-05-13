import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createBackup, updateBackupConfig } from "../src/backup-service.js";
import { migrateHistory } from "../src/import-service.js";
import { createReport, exportReport, reviewReport } from "../src/report-service.js";
import { getStatisticsSummary } from "../src/statistics-service.js";
import { JsonStore } from "../src/store.js";
import { WorkRecordService } from "../src/work-record-service.js";

const makeContext = () => {
  const file = path.join(os.tmpdir(), `worker-stats-api-${cryptoRandom()}.json`);
  const store = new JsonStore(file);
  store.reset();
  const service = new WorkRecordService(store);
  const data = store.getData();
  return {
    store,
    service,
    admin: data.users.find((user) => user.id === "usr-admin"),
    manager: data.users.find((user) => user.id === "usr-manager-01"),
    leader: data.users.find((user) => user.id === "usr-leader-0101"),
    worker: data.users.find((user) => user.id === "usr-worker-0101002")
  };
};

test("allows duplicate worker/date/shift/process records and keeps them pending first review", () => {
  const { service, worker } = makeContext();
  const input = pieceInput();
  const first = service.create(worker, input);
  const second = service.create(worker, input);

  assert.notEqual(first.id, second.id);
  assert.equal(first.status, "pending_team_review");
  assert.equal(second.status, "pending_team_review");
  assert.equal(first.calculatedWage, 88);
  assert.equal(first.unitPriceSnapshot, 1.1);
});

test("requires team approval and workshop final approval before statistics include records", () => {
  const { service, worker, leader, manager } = makeContext();
  const record = service.create(worker, pieceInput({ completedQty: 100, qualifiedQty: 90 }));

  assert.equal(service.effectiveSummary(manager).totals.recordCount, 0);

  const teamApproved = service.approveTeam(leader, record.id, { action: "approve", opinion: "ok" });
  assert.equal(teamApproved.status, "pending_workshop_review");
  assert.equal(service.effectiveSummary(manager).totals.recordCount, 0);

  const effective = service.approveWorkshop(manager, record.id, { action: "approve", opinion: "ok" });
  assert.equal(effective.status, "effective");
  const summary = service.effectiveSummary(manager);
  assert.equal(summary.totals.recordCount, 1);
  assert.equal(summary.totals.qualifiedQty, 90);
  assert.equal(summary.totals.calculatedWage, 99);
});

test("rejects direct edits after effective and supports team-started change approval", () => {
  const { service, worker, leader, manager } = makeContext();
  const record = service.create(worker, pieceInput({ completedQty: 100, qualifiedQty: 90 }));
  service.approveTeam(leader, record.id, { action: "approve" });
  service.approveWorkshop(manager, record.id, { action: "approve" });

  assert.throws(
    () => service.updatePending(worker, record.id, { qualifiedQty: 80 }),
    /Only pending or rejected records can be edited directly/
  );

  const request = service.requestChange(leader, record.id, {
    reason: "correct qualified quantity",
    afterData: { completedQty: 100, qualifiedQty: 95 }
  });
  assert.equal(request.status, "pending_workshop_review");
  const approved = service.approveChangeRequest(manager, request.id, { action: "approve", opinion: "confirmed" });
  assert.equal(approved.status, "approved");

  const changed = service.get(manager, record.id);
  assert.equal(changed.status, "effective");
  assert.equal(changed.qualifiedQty, 95);
  assert.equal(changed.calculatedWage, 104.5);
  assert.equal(changed.version, 2);
});

test("requires workshop and admin double approval to void effective records", () => {
  const { service, worker, leader, manager, admin } = makeContext();
  const record = service.create(worker, pieceInput());
  service.approveTeam(leader, record.id, { action: "approve" });
  service.approveWorkshop(manager, record.id, { action: "approve" });

  const request = service.requestDelete(manager, record.id, { reason: "duplicate imported source row" });
  assert.equal(request.status, "pending_workshop_review");

  const afterWorkshop = service.approveChangeRequest(manager, request.id, { action: "approve", opinion: "agree" });
  assert.equal(afterWorkshop.status, "pending_admin_review");
  assert.equal(service.get(manager, record.id).status, "delete_pending");

  const afterAdmin = service.approveChangeRequest(admin, request.id, { action: "approve", opinion: "void" });
  assert.equal(afterAdmin.status, "approved");
  const voided = service.get(manager, record.id);
  assert.equal(voided.status, "voided");
  assert.equal(service.effectiveSummary(manager).totals.recordCount, 0);
});

test("calculates hourly, overtime, downtime, training, and rework wages with snapshots", () => {
  const { service, worker } = makeContext();
  const hourly = service.create(worker, hourlyInput({ workType: "hourly", workHours: 2 }));
  const overtime = service.create(worker, hourlyInput({ workType: "overtime", workHours: 2, overtimeType: "weekend" }));
  const downtime = service.create(worker, {
    ...baseInput(),
    workType: "downtime",
    downtimeStart: "2026-05-13T08:00:00+08:00",
    downtimeEnd: "2026-05-13T10:00:00+08:00",
    downtimeReason: "equipment"
  });
  const training = service.create(worker, {
    ...baseInput(),
    workType: "training",
    trainingStart: "2026-05-13T08:00:00+08:00",
    trainingEnd: "2026-05-13T10:00:00+08:00",
    trainingContent: "safety"
  });
  const rework = service.create(worker, {
    ...baseInput(),
    workType: "rework",
    processId: "proc-cut",
    completedQty: 10,
    qualifiedQty: 10,
    reworkReason: "surface defect"
  });

  assert.equal(hourly.calculatedWage, 44);
  assert.equal(overtime.calculatedWage, 88);
  assert.equal(downtime.calculatedWage, 35.2);
  assert.equal(training.calculatedWage, 44);
  assert.equal(rework.calculatedWage, 11);
  assert.equal(overtime.wageRuleSnapshot.multiplier, 2);
});

test("stores approval and audit trail for traceability", () => {
  const { service, worker, leader, manager } = makeContext();
  const record = service.create(worker, pieceInput());
  service.approveTeam(leader, record.id, { action: "approve" });
  service.approveWorkshop(manager, record.id, { action: "approve" });

  const trail = service.auditTrail(manager, record.id);
  assert.equal(trail.approvals.length, 2);
  assert.ok(trail.auditLogs.length >= 3);
  assert.equal(trail.record.status, "effective");
});

test("summarizes only effective records and resolves weekly periods Monday to Sunday", () => {
  const { service, worker, leader, manager, store } = makeContext();
  const record = service.create(worker, pieceInput({ workDate: "2026-05-13", completedQty: 100, qualifiedQty: 95 }));
  service.approveTeam(leader, record.id, { action: "approve" });
  service.approveWorkshop(manager, record.id, { action: "approve" });

  const summary = getStatisticsSummary(store.getData(), { period: "weekly", date: "2026-05-13" }, manager);

  assert.equal(summary.period.startDate, "2026-05-11");
  assert.equal(summary.period.endDate, "2026-05-17");
  assert.equal(summary.totals.recordCount, 1);
  assert.equal(summary.totals.qualifiedQty, 95);
});

test("requires director review before monthly reports are archived", () => {
  const { service, worker, leader, manager, admin, store } = makeContext();
  const record = service.create(worker, pieceInput({ workDate: "2026-05-13", completedQty: 80, qualifiedQty: 80 }));
  service.approveTeam(leader, record.id, { action: "approve" });
  service.approveWorkshop(manager, record.id, { action: "approve" });

  const report = store.transaction((data) =>
    createReport(data, { period: "monthly", date: "2026-05-13", scopeType: "workshop", scopeId: "wsp-01" }, admin)
  );
  assert.equal(report.status, "pending_director_review");

  const reviewed = store.transaction((data) => reviewReport(data, report.id, { action: "approve", opinion: "ok" }, admin));
  assert.equal(reviewed.status, "archived");
  assert.ok(reviewed.archivedAt);
});

test("exports reports to csv and simple pdf payloads", () => {
  const { service, worker, leader, manager, admin, store } = makeContext();
  const previousExportDir = process.env.WORKER_STATS_REPORT_EXPORT_DIR;
  process.env.WORKER_STATS_REPORT_EXPORT_DIR = path.join(os.tmpdir(), `worker-stats-reports-${cryptoRandom()}`);
  const record = service.create(worker, pieceInput({ workDate: "2026-05-13" }));
  service.approveTeam(leader, record.id, { action: "approve" });
  service.approveWorkshop(manager, record.id, { action: "approve" });
  const report = store.transaction((data) => createReport(data, { period: "daily", date: "2026-05-13" }, admin));

  let csv;
  let pdf;
  try {
    csv = store.transaction((data) => exportReport(data, report.id, "excel", admin));
    pdf = store.transaction((data) => exportReport(data, report.id, "pdf", admin));
  } finally {
    if (previousExportDir === undefined) {
      delete process.env.WORKER_STATS_REPORT_EXPORT_DIR;
    } else {
      process.env.WORKER_STATS_REPORT_EXPORT_DIR = previousExportDir;
    }
  }

  assert.match(csv.content, /Completed Qty/);
  assert.equal(csv.contentType, "text/csv; charset=utf-8");
  assert.match(pdf.content, /^%PDF-1\.4/);
  assert.equal(pdf.contentType, "application/pdf");
});

test("migrates six months of historical workload and reports row failures", () => {
  const { store, admin } = makeContext();
  const job = store.transaction((data) =>
    migrateHistory(
      data,
      {
        months: 6,
        sourceName: "legacy-excel",
        rows: [
          {
            workerCode: "0101002",
            workshopCode: "01",
            teamCode: "01",
            processCode: "CUT",
            workType: "piece",
            workDate: "2026-05-13",
            shift: "day",
            completedQty: 20,
            qualifiedQty: 18
          },
          {
            workerCode: "0101002",
            workshopCode: "01",
            teamCode: "01",
            processCode: "CUT",
            workType: "piece",
            workDate: "2025-01-01",
            shift: "day",
            completedQty: 20,
            qualifiedQty: 18
          },
          {
            workerCode: "missing",
            workshopCode: "01",
            teamCode: "01",
            processCode: "CUT",
            workType: "piece",
            workDate: "2026-05-13",
            shift: "day",
            completedQty: 20,
            qualifiedQty: 18
          }
        ]
      },
      admin
    )
  );

  assert.equal(job.status, "partial_success");
  assert.equal(job.successCount, 1);
  assert.equal(job.failureCount, 2);
  assert.equal(store.getData().workRecords.filter((record) => record.status === "effective").length, 1);
});

test("creates local and nas backup records with six-month retention config", () => {
  const { store, admin } = makeContext();
  const root = path.join(os.tmpdir(), `worker-stats-backups-${cryptoRandom()}`);
  const localPath = path.join(root, "local");
  const nasPath = path.join(root, "nas");

  const backup = store.transaction((data) => {
    updateBackupConfig(data, { localPath, nasPath, retentionMonths: 6 }, admin);
    return createBackup(data, { type: "manual" }, admin);
  });

  assert.equal(backup.status, "success");
  assert.equal(backup.retentionMonths, 6);
  assert.equal(backup.files.length, 2);
  assert.ok(backup.files.every((file) => file.filePath.includes(root)));
});

const pieceInput = (overrides = {}) => ({
  ...baseInput(),
  workType: "piece",
  processId: "proc-cut",
  completedQty: 100,
  qualifiedQty: 80,
  ...overrides
});

const hourlyInput = (overrides = {}) => ({
  ...baseInput(),
  shift: "middle",
  ...overrides
});

const baseInput = () => ({
  workerId: "wrk-0101002",
  workshopId: "wsp-01",
  teamId: "team-0101",
  workDate: new Date().toISOString().slice(0, 10),
  shift: "day"
});

const cryptoRandom = () => Math.random().toString(36).slice(2);
