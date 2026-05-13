import {
  ApiError,
  activeOnly,
  assertApi,
  ensurePositiveNumber,
  ensureTwoDigitCode,
  isEnabled,
  newId,
  normalizeCode,
  normalizeOptionalText,
  normalizeText,
  nowIso,
  pick,
  sameId,
  toArray
} from "../utils.js";
import {
  assertStatisticianWorkshop,
  assertTeamScope,
  assertWorkerScope,
  assertWorkshopScope,
  filterByDataScope,
  getDataScope,
  hasAnyRole,
  isAdmin
} from "../permissions.js";
import { writeAuditLog } from "./auditService.js";

export const listWorkshops = (data, user, query) => {
  let items = data.workshops.filter(activeOnly);
  items = filterByDataScope(user, items, (item) => ({ workshopId: item.id }));
  return filterItems(items, query, ["code", "name", "managerName"]);
};

export const createWorkshop = (data, ctx, body) => {
  const now = nowIso();
  const code = ensureTwoDigitCode(body.code, "code");
  ensureUnique(data.workshops, "code", code, null, "Workshop code already exists");
  const workshop = {
    id: newId("wsp-"),
    code,
    name: normalizeText(body.name, "name"),
    managerName: normalizeOptionalText(body.managerName, 80),
    phone: normalizeOptionalText(body.phone, 30),
    description: normalizeOptionalText(body.description, 300),
    status: body.status === "inactive" ? "inactive" : "active",
    createdBy: ctx.currentUser.id,
    updatedBy: ctx.currentUser.id,
    createdAt: now,
    updatedAt: now,
    deletedAt: null
  };
  data.workshops.push(workshop);
  writeAuditLog(data, ctx, {
    module: "workshops",
    action: "create",
    targetType: "workshop",
    targetId: workshop.id,
    afterData: workshop
  });
  return workshop;
};

export const updateWorkshop = (data, ctx, id, body) => {
  const workshop = getActive(data.workshops, id, "Workshop not found");
  const before = { ...workshop };
  if (body.code !== undefined) {
    const code = ensureTwoDigitCode(body.code, "code");
    ensureUnique(data.workshops, "code", code, id, "Workshop code already exists");
    workshop.code = code;
  }
  if (body.name !== undefined) workshop.name = normalizeText(body.name, "name");
  if (body.managerName !== undefined) workshop.managerName = normalizeOptionalText(body.managerName, 80);
  if (body.phone !== undefined) workshop.phone = normalizeOptionalText(body.phone, 30);
  if (body.description !== undefined) workshop.description = normalizeOptionalText(body.description, 300);
  if (body.status !== undefined) workshop.status = normalizeStatus(body.status, ["active", "inactive"]);
  touch(workshop, ctx.currentUser.id);
  writeAuditLog(data, ctx, {
    module: "workshops",
    action: "update",
    targetType: "workshop",
    targetId: workshop.id,
    beforeData: before,
    afterData: workshop
  });
  return workshop;
};

export const deleteWorkshop = (data, ctx, id) => {
  const workshop = getActive(data.workshops, id, "Workshop not found");
  const hasTeams = data.teams.some((team) => activeOnly(team) && sameId(team.workshopId, id));
  assertApi(!hasTeams, 409, "IN_USE", "Workshop has teams and cannot be deleted");
  softDelete(data, ctx, workshop, "workshops", "workshop");
  return workshop;
};

export const listTeams = (data, user, query) => {
  let items = data.teams.filter(activeOnly);
  if (query.workshopId) {
    items = items.filter((item) => sameId(item.workshopId, query.workshopId));
  }
  items = filterByDataScope(user, items, (item) => ({ workshopId: item.workshopId, teamId: item.id }));
  return filterItems(items, query, ["code", "name", "description"]);
};

export const createTeam = (data, ctx, body) => {
  const workshop = getActive(data.workshops, body.workshopId, "Workshop not found");
  assertWorkshopScope(ctx.currentUser, workshop.id);
  const code = ensureTwoDigitCode(body.code, "code");
  ensureUniqueTeamCode(data, workshop.id, code, null);
  const team = {
    id: newId("team-"),
    code,
    name: normalizeText(body.name, "name"),
    workshopId: workshop.id,
    leaderWorkerId: null,
    description: normalizeOptionalText(body.description, 300),
    status: body.status === "inactive" ? "inactive" : "active",
    createdBy: ctx.currentUser.id,
    updatedBy: ctx.currentUser.id,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    deletedAt: null
  };
  data.teams.push(team);
  if (body.leaderWorkerId) {
    setTeamLeader(data, ctx, team, body.leaderWorkerId);
  }
  writeAuditLog(data, ctx, {
    module: "teams",
    action: "create",
    targetType: "team",
    targetId: team.id,
    afterData: team
  });
  return team;
};

export const updateTeam = (data, ctx, id, body) => {
  const team = getActive(data.teams, id, "Team not found");
  const before = { ...team };
  assertTeamScope(ctx.currentUser, team.id, team.workshopId);
  if (body.workshopId !== undefined && !sameId(body.workshopId, team.workshopId)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Team workshop cannot be changed after creation");
  }
  if (body.code !== undefined) {
    const code = ensureTwoDigitCode(body.code, "code");
    ensureUniqueTeamCode(data, team.workshopId, code, id);
    team.code = code;
  }
  if (body.name !== undefined) team.name = normalizeText(body.name, "name");
  if (body.description !== undefined) team.description = normalizeOptionalText(body.description, 300);
  if (body.status !== undefined) team.status = normalizeStatus(body.status, ["active", "inactive"]);
  if (body.leaderWorkerId !== undefined) {
    if (body.leaderWorkerId === null || body.leaderWorkerId === "") {
      team.leaderWorkerId = null;
    } else {
      setTeamLeader(data, ctx, team, body.leaderWorkerId);
    }
  }
  touch(team, ctx.currentUser.id);
  writeAuditLog(data, ctx, {
    module: "teams",
    action: "update",
    targetType: "team",
    targetId: team.id,
    beforeData: before,
    afterData: team
  });
  return team;
};

export const deleteTeam = (data, ctx, id) => {
  const team = getActive(data.teams, id, "Team not found");
  assertTeamScope(ctx.currentUser, team.id, team.workshopId);
  const hasWorkers = data.workers.some((worker) => activeOnly(worker) && sameId(worker.teamId, id));
  assertApi(!hasWorkers, 409, "IN_USE", "Team has workers and cannot be deleted");
  softDelete(data, ctx, team, "teams", "team");
  return team;
};

export const listWorkers = (data, user, query) => {
  let items = data.workers.filter(activeOnly);
  if (query.workshopId) items = items.filter((item) => sameId(item.workshopId, query.workshopId));
  if (query.teamId) items = items.filter((item) => sameId(item.teamId, query.teamId));
  items = filterByDataScope(user, items, (item) => ({ workshopId: item.workshopId, teamId: item.teamId, workerId: item.id }));
  return filterItems(items, query, ["code", "name", "position", "phone"]);
};

export const createWorker = (data, ctx, body) => {
  const team = getActive(data.teams, body.teamId, "Team not found");
  const workshop = getActive(data.workshops, team.workshopId, "Workshop not found");
  if (body.workshopId !== undefined && !sameId(body.workshopId, workshop.id)) {
    throw new ApiError(400, "VALIDATION_ERROR", "worker workshopId must match the selected team");
  }
  assertTeamScope(ctx.currentUser, team.id, team.workshopId);
  const now = nowIso();
  const worker = {
    id: newId("wrk-"),
    code: generateWorkerCode(data, workshop, team),
    name: normalizeText(body.name, "name"),
    gender: normalizeEnum(body.gender, ["male", "female", "unknown"], "unknown"),
    age: body.age === undefined ? null : ensurePositiveNumber(body.age, "age"),
    hireDate: body.hireDate || null,
    workshopId: workshop.id,
    teamId: team.id,
    position: normalizeOptionalText(body.position, 80),
    wageType: normalizeEnum(body.wageType, ["piece", "hourly", "mixed"], "piece"),
    pieceUnitPrice: ensurePositiveNumber(body.pieceUnitPrice, "pieceUnitPrice"),
    hourlyRate: ensurePositiveNumber(body.hourlyRate, "hourlyRate"),
    phone: normalizeOptionalText(body.phone, 30),
    status: normalizeEnum(body.status, ["active", "resigned", "disabled"], "active"),
    remark: normalizeOptionalText(body.remark, 300),
    createdBy: ctx.currentUser.id,
    updatedBy: ctx.currentUser.id,
    createdAt: now,
    updatedAt: now,
    deletedAt: null
  };
  if (body.code !== undefined && String(body.code).trim() !== "") {
    throw new ApiError(400, "VALIDATION_ERROR", "Worker code is generated automatically and cannot be supplied manually");
  }
  data.workers.push(worker);
  writeAuditLog(data, ctx, {
    module: "workers",
    action: "create",
    targetType: "worker",
    targetId: worker.id,
    afterData: worker
  });
  return worker;
};

export const updateWorker = (data, ctx, id, body) => {
  const worker = getActive(data.workers, id, "Worker not found");
  assertWorkerScope(ctx.currentUser, worker);
  if (!canMutateWorker(ctx.currentUser, worker)) {
    throw new ApiError(403, "FORBIDDEN", "Current user cannot modify this worker");
  }
  if (body.code !== undefined && String(body.code) !== worker.code) {
    throw new ApiError(400, "VALIDATION_ERROR", "Worker code is generated automatically and cannot be changed");
  }
  const before = { ...worker };
  if (body.teamId !== undefined && !sameId(body.teamId, worker.teamId)) {
    const newTeam = getActive(data.teams, body.teamId, "Target team not found");
    assertTeamScope(ctx.currentUser, newTeam.id, newTeam.workshopId);
    worker.teamId = newTeam.id;
    worker.workshopId = newTeam.workshopId;
    worker.code = generateWorkerCode(data, getActive(data.workshops, newTeam.workshopId, "Workshop not found"), newTeam);
  }
  if (body.name !== undefined) worker.name = normalizeText(body.name, "name");
  if (body.gender !== undefined) worker.gender = normalizeEnum(body.gender, ["male", "female", "unknown"], "unknown");
  if (body.age !== undefined) worker.age = ensurePositiveNumber(body.age, "age");
  if (body.hireDate !== undefined) worker.hireDate = body.hireDate || null;
  if (body.position !== undefined) worker.position = normalizeOptionalText(body.position, 80);
  if (body.wageType !== undefined) worker.wageType = normalizeEnum(body.wageType, ["piece", "hourly", "mixed"], "piece");
  if (body.pieceUnitPrice !== undefined) worker.pieceUnitPrice = ensurePositiveNumber(body.pieceUnitPrice, "pieceUnitPrice");
  if (body.hourlyRate !== undefined) worker.hourlyRate = ensurePositiveNumber(body.hourlyRate, "hourlyRate");
  if (body.phone !== undefined) worker.phone = normalizeOptionalText(body.phone, 30);
  if (body.status !== undefined) worker.status = normalizeStatus(body.status, ["active", "resigned", "disabled"]);
  if (body.remark !== undefined) worker.remark = normalizeOptionalText(body.remark, 300);
  touch(worker, ctx.currentUser.id);
  writeAuditLog(data, ctx, {
    module: "workers",
    action: "update",
    targetType: "worker",
    targetId: worker.id,
    beforeData: before,
    afterData: worker
  });
  return worker;
};

export const deleteWorker = (data, ctx, id) => {
  const worker = getActive(data.workers, id, "Worker not found");
  assertWorkerScope(ctx.currentUser, worker);
  if (!canMutateWorker(ctx.currentUser, worker)) {
    throw new ApiError(403, "FORBIDDEN", "Current user cannot delete this worker");
  }
  const usedByRecords = data.workRecords.some((record) => activeOnly(record) && sameId(record.workerId, id));
  if (usedByRecords) {
    worker.status = "resigned";
    touch(worker, ctx.currentUser.id);
    writeAuditLog(data, ctx, {
      module: "workers",
      action: "disable_instead_of_delete",
      targetType: "worker",
      targetId: worker.id,
      afterData: worker
    });
    return worker;
  }
  softDelete(data, ctx, worker, "workers", "worker");
  return worker;
};

export const listProcesses = (data, user, query) => {
  let items = data.processes.filter(activeOnly);
  if (query.workshopId) {
    items = items.filter((item) => item.workshopIds.includes(query.workshopId));
  }
  const scope = getDataScope(user);
  if (scope !== "factory") {
    items = items.filter((item) => item.workshopIds.includes(user.workshopId));
  }
  return filterItems(items, query, ["code", "name", "description"]);
};

export const createProcess = (data, ctx, body) => {
  const workshopIds = validateWorkshopIds(data, ctx, body.workshopIds || body.workshopId);
  const code = normalizeCode(body.code, "code");
  ensureUnique(data.processes, "code", code, null, "Process code already exists");
  const process = {
    id: newId("proc-"),
    code,
    name: normalizeText(body.name, "name"),
    workshopIds,
    description: normalizeOptionalText(body.description, 300),
    pieceUnitPrice: ensurePositiveNumber(body.pieceUnitPrice, "pieceUnitPrice"),
    standardHours: ensurePositiveNumber(body.standardHours, "standardHours"),
    status: body.status === "inactive" ? "inactive" : "active",
    remark: normalizeOptionalText(body.remark, 300),
    createdBy: ctx.currentUser.id,
    updatedBy: ctx.currentUser.id,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    deletedAt: null
  };
  data.processes.push(process);
  writeAuditLog(data, ctx, {
    module: "processes",
    action: "create",
    targetType: "process",
    targetId: process.id,
    afterData: process
  });
  return process;
};

export const updateProcess = (data, ctx, id, body) => {
  const process = getActive(data.processes, id, "Process not found");
  const before = { ...process, workshopIds: [...process.workshopIds] };
  if (body.code !== undefined) {
    const code = normalizeCode(body.code, "code");
    ensureUnique(data.processes, "code", code, id, "Process code already exists");
    process.code = code;
  }
  if (body.name !== undefined) process.name = normalizeText(body.name, "name");
  if (body.workshopIds !== undefined || body.workshopId !== undefined) {
    process.workshopIds = validateWorkshopIds(data, ctx, body.workshopIds || body.workshopId);
  }
  if (body.description !== undefined) process.description = normalizeOptionalText(body.description, 300);
  if (body.pieceUnitPrice !== undefined) process.pieceUnitPrice = ensurePositiveNumber(body.pieceUnitPrice, "pieceUnitPrice");
  if (body.standardHours !== undefined) process.standardHours = ensurePositiveNumber(body.standardHours, "standardHours");
  if (body.status !== undefined) process.status = normalizeStatus(body.status, ["active", "inactive"]);
  if (body.remark !== undefined) process.remark = normalizeOptionalText(body.remark, 300);
  touch(process, ctx.currentUser.id);
  writeAuditLog(data, ctx, {
    module: "processes",
    action: "update",
    targetType: "process",
    targetId: process.id,
    beforeData: before,
    afterData: process
  });
  return process;
};

export const deleteProcess = (data, ctx, id) => {
  const process = getActive(data.processes, id, "Process not found");
  const usedByRecords = data.workRecords.some((record) => activeOnly(record) && sameId(record.processId, id));
  if (usedByRecords) {
    process.status = "inactive";
    touch(process, ctx.currentUser.id);
    writeAuditLog(data, ctx, {
      module: "processes",
      action: "disable_instead_of_delete",
      targetType: "process",
      targetId: process.id,
      afterData: process
    });
    return process;
  }
  softDelete(data, ctx, process, "processes", "process");
  return process;
};

export const listSettings = (data, query) => filterItems(data.systemSettings.filter(activeOnly), query, ["key", "description"]);

export const upsertSetting = (data, ctx, body) => {
  const key = normalizeText(body.key, "key", 120);
  let setting = data.systemSettings.find((item) => item.key === key && activeOnly(item));
  const before = setting ? { ...setting } : null;
  if (!setting) {
    setting = {
      id: newId("set-"),
      key,
      value: body.value,
      type: normalizeEnum(body.type, ["string", "number", "boolean", "json"], "string"),
      description: normalizeOptionalText(body.description, 300),
      updatedBy: ctx.currentUser.id,
      updatedAt: nowIso(),
      deletedAt: null
    };
    data.systemSettings.push(setting);
  } else {
    if (body.value !== undefined) setting.value = body.value;
    if (body.type !== undefined) setting.type = normalizeEnum(body.type, ["string", "number", "boolean", "json"], setting.type);
    if (body.description !== undefined) setting.description = normalizeOptionalText(body.description, 300);
    setting.updatedBy = ctx.currentUser.id;
    setting.updatedAt = nowIso();
  }
  writeAuditLog(data, ctx, {
    module: "settings",
    action: before ? "update" : "create",
    targetType: "setting",
    targetId: setting.id,
    beforeData: before,
    afterData: setting
  });
  return setting;
};

export const listAuditLogs = (data, user, query) => {
  let logs = [...data.auditLogs].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const scope = getAuditScopeFilter(data, user);
  logs = logs.filter(scope);
  if (query.module) logs = logs.filter((item) => item.module === query.module);
  if (query.action) logs = logs.filter((item) => item.action === query.action);
  return filterItems(logs, query, ["username", "module", "action", "targetType", "targetId"]);
};

const getAuditScopeFilter = (data, user) => {
  if (isAdmin(user) || hasAnyRole(user, ["factory_director"])) {
    return () => true;
  }
  const visibleWorkerIds = new Set(
    filterByDataScope(user, data.workers.filter(activeOnly), (item) => ({
      workshopId: item.workshopId,
      teamId: item.teamId,
      workerId: item.id
    })).map((item) => item.id)
  );
  return (log) => {
    if (log.userId === user.id) return true;
    if (log.targetType === "worker") return visibleWorkerIds.has(log.targetId);
    return false;
  };
};

const setTeamLeader = (data, ctx, team, leaderWorkerId) => {
  const worker = getActive(data.workers, leaderWorkerId, "Leader worker not found");
  assertApi(sameId(worker.teamId, team.id), 400, "VALIDATION_ERROR", "Team leader must be a worker in the same team");
  assertWorkerScope(ctx.currentUser, worker);
  team.leaderWorkerId = worker.id;
};

const validateWorkshopIds = (data, ctx, value) => {
  const workshopIds = toArray(value).length ? toArray(value) : [value];
  assertApi(workshopIds.length > 0, 400, "VALIDATION_ERROR", "At least one workshop is required");
  const uniqueIds = [...new Set(workshopIds.map(String))];
  for (const workshopId of uniqueIds) {
    const workshop = getActive(data.workshops, workshopId, "Workshop not found");
    assertApi(isEnabled(workshop), 400, "VALIDATION_ERROR", "Process can only use active workshops");
    assertWorkshopScope(ctx.currentUser, workshop.id);
  }
  return uniqueIds;
};

const generateWorkerCode = (data, workshop, team) => {
  const prefix = `${workshop.code}${team.code}`;
  const maxSequence = data.workers
    .filter((worker) => worker.code?.startsWith(prefix))
    .map((worker) => Number.parseInt(worker.code.slice(4), 10))
    .filter(Number.isFinite)
    .reduce((max, value) => Math.max(max, value), 0);
  const next = maxSequence + 1;
  assertApi(next <= 999, 409, "WORKER_CODE_EXHAUSTED", "Worker code sequence exceeded 999 for this workshop/team");
  return `${prefix}${String(next).padStart(3, "0")}`;
};

const canMutateWorker = (user, worker) => {
  if (isAdmin(user)) return true;
  if (hasAnyRole(user, ["workshop_manager", "statistician"])) return sameId(user.workshopId, worker.workshopId);
  if (hasAnyRole(user, ["team_leader"])) return sameId(user.teamId, worker.teamId);
  return sameId(user.workerId, worker.id);
};

const filterItems = (items, query, searchFields) => {
  let output = items;
  if (query.status) output = output.filter((item) => item.status === query.status);
  if (query.q) {
    const q = String(query.q).toLowerCase();
    output = output.filter((item) => searchFields.some((field) => String(item[field] || "").toLowerCase().includes(q)));
  }
  const offset = parseInt(query.offset || "0", 10);
  const limit = Math.min(parseInt(query.limit || "50", 10), 200);
  const safeOffset = Number.isFinite(offset) && offset > 0 ? offset : 0;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 50;
  return {
    items: output.slice(safeOffset, safeOffset + safeLimit),
    meta: { total: output.length, offset: safeOffset, limit: safeLimit, hasMore: safeOffset + safeLimit < output.length }
  };
};

const ensureUnique = (items, field, value, currentId, message) => {
  const exists = items.some((item) => activeOnly(item) && item[field] === value && !sameId(item.id, currentId));
  assertApi(!exists, 409, "UNIQUE_CONSTRAINT", message);
};

const ensureUniqueTeamCode = (data, workshopId, code, currentId) => {
  const exists = data.teams.some(
    (team) => activeOnly(team) && sameId(team.workshopId, workshopId) && team.code === code && !sameId(team.id, currentId)
  );
  assertApi(!exists, 409, "UNIQUE_CONSTRAINT", "Team code already exists in this workshop");
};

const getActive = (items, id, message) => {
  const item = items.find((candidate) => sameId(candidate.id, id) && activeOnly(candidate));
  if (!item) {
    throw new ApiError(404, "NOT_FOUND", message);
  }
  return item;
};

const touch = (item, userId) => {
  item.updatedBy = userId;
  item.updatedAt = nowIso();
};

const softDelete = (data, ctx, item, module, targetType) => {
  const before = { ...item };
  item.deletedAt = nowIso();
  item.status = "inactive";
  touch(item, ctx.currentUser.id);
  writeAuditLog(data, ctx, {
    module,
    action: "soft_delete",
    targetType,
    targetId: item.id,
    beforeData: before,
    afterData: item
  });
};

const normalizeStatus = (value, allowed) => normalizeEnum(value, allowed, "active");

const normalizeEnum = (value, allowed, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  const text = String(value);
  assertApi(allowed.includes(text), 400, "VALIDATION_ERROR", `Value must be one of: ${allowed.join(", ")}`);
  return text;
};
