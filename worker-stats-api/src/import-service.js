import {
  addAuditLog,
  assertRows,
  buildLookups,
  ensureCollections,
  numberValue,
  parseDateOnly,
  recordDate,
  toList
} from "./domain.js";
import { ApiError, assertApi, newId, normalizeText, nowIso } from "./utils.js";
import { WORK_RECORD_STATUS, normalizeWorkRecordStatus } from "./work-record-status.js";

const allowedTypes = new Set(["workers", "workRecords", "workshops", "teams", "processes"]);

export const importRows = (data, type, rows, user, options = {}) => {
  ensureCollections(data);
  const normalizedType = String(type || "").trim();
  assertApi(allowedTypes.has(normalizedType), 400, "VALIDATION_ERROR", "Unsupported import type");
  const checkedRows = assertRows(rows);
  const job = createJob("import", normalizedType, checkedRows.length, user, options);

  for (let index = 0; index < checkedRows.length; index += 1) {
    const rowNumber = index + 1;
    try {
      const result = importOne(data, normalizedType, checkedRows[index], user, options);
      job.successCount += 1;
      job.successes.push({ row: rowNumber, id: result.id, action: result.action });
    } catch (error) {
      job.failureCount += 1;
      job.failures.push({
        row: rowNumber,
        code: error.code || "IMPORT_ROW_FAILED",
        reason: error.message,
        details: error.details || null
      });
    }
  }

  job.status = job.failureCount === 0 ? "success" : job.successCount > 0 ? "partial_success" : "failed";
  job.finishedAt = nowIso();
  data.importJobs.push(job);
  addAuditLog(data, user, "imports", normalizedType, "importJob", job.id, {
    status: job.status,
    successCount: job.successCount,
    failureCount: job.failureCount
  });
  return job;
};

export const migrateHistory = (data, payload, user) => {
  ensureCollections(data);
  const months = Number(payload.months || 6);
  assertApi(Number.isInteger(months) && months > 0 && months <= 24, 400, "VALIDATION_ERROR", "months must be 1-24");
  const rows = assertRows(payload.rows);
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months);
  const cutoffDate = cutoff.toISOString().slice(0, 10);
  const acceptedRows = [];
  const skippedRows = [];

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const rowDate = String(row.workDate || row.work_date || row.date || "").slice(0, 10);
    if (!rowDate || rowDate < cutoffDate) {
      skippedRows.push({
        row: index + 1,
        code: "OUT_OF_RANGE",
        reason: `workDate must be within the last ${months} months`,
        value: rowDate || null
      });
      continue;
    }
    acceptedRows.push(row);
  }

  const job = importRows(data, "workRecords", acceptedRows, user, { ...payload, migration: true, allowUpsert: true });
  const migration = {
    id: newId("mig-"),
    type: "six_month_history",
    months,
    cutoffDate,
    sourceName: payload.sourceName || "manual",
    importJobId: job.id,
    totalRows: rows.length,
    acceptedRows: acceptedRows.length,
    skippedRows: skippedRows.length,
    successCount: job.successCount,
    failureCount: job.failureCount + skippedRows.length,
    failures: [...skippedRows, ...job.failures],
    status: job.failureCount + skippedRows.length === 0 ? "success" : job.successCount > 0 ? "partial_success" : "failed",
    createdBy: user.id,
    createdAt: nowIso(),
    finishedAt: nowIso()
  };
  data.migrationJobs.push(migration);
  addAuditLog(data, user, "migrations", "six_month_history", "migrationJob", migration.id, {
    status: migration.status,
    successCount: migration.successCount,
    failureCount: migration.failureCount
  });
  return migration;
};

const createJob = (kind, type, totalRows, user, options) => ({
  id: newId(kind === "import" ? "imp-" : "job-"),
  type,
  totalRows,
  successCount: 0,
  failureCount: 0,
  successes: [],
  failures: [],
  options,
  status: "running",
  createdBy: user.id,
  createdAt: nowIso(),
  finishedAt: null
});

const importOne = (data, type, row, user, options) => {
  if (type === "workers") return importWorker(data, row, user, options);
  if (type === "workRecords") return importWorkRecord(data, row, user, options);
  if (type === "workshops") return importWorkshop(data, row, user, options);
  if (type === "teams") return importTeam(data, row, user, options);
  if (type === "processes") return importProcess(data, row, user, options);
  throw new ApiError(400, "VALIDATION_ERROR", "Unsupported import type");
};

const importWorker = (data, row, user, options) => {
  const lookups = buildLookups(data);
  const code = normalizeText(row.code || row.workerCode, "worker code", 30).toUpperCase();
  const existing = lookups.workersByCode.get(code);
  if (existing && !options.allowUpsert) {
    throw new ApiError(409, "DUPLICATE_CODE", `Worker code ${code} already exists`);
  }
  const workshop = findWorkshop(data, row.workshopId, row.workshopCode);
  const team = findTeam(data, row.teamId, row.teamCode, workshop?.id);
  const item = existing || {
    id: newId("wrk-"),
    code,
    createdBy: user.id,
    createdAt: nowIso(),
    deletedAt: null
  };
  Object.assign(item, {
    name: normalizeText(row.name || row.workerName, "worker name", 80),
    gender: row.gender || "",
    age: row.age ? Number(row.age) : null,
    hireDate: row.hireDate || row.hire_date || "",
    workshopId: workshop.id,
    teamId: team.id,
    position: row.position || "",
    wageType: row.wageType || row.wage_type || "piece",
    pieceUnitPrice: numberValue(row.pieceUnitPrice, row.piece_unit_price),
    hourlyRate: numberValue(row.hourlyRate, row.hourly_rate),
    phone: row.phone || "",
    status: row.status || "active",
    remark: row.remark || "",
    updatedBy: user.id,
    updatedAt: nowIso()
  });
  if (!existing) data.workers.push(item);
  return { id: item.id, action: existing ? "updated" : "created" };
};

const importWorkRecord = (data, row, user, options) => {
  const worker = findWorker(data, row.workerId, row.workerCode);
  const workshop = findWorkshop(data, row.workshopId || worker.workshopId, row.workshopCode);
  const team = findTeam(data, row.teamId || worker.teamId, row.teamCode, workshop.id);
  const process = row.processId || row.processCode ? findProcess(data, row.processId, row.processCode) : null;
  const workDate = parseDateOnly(row.workDate || row.work_date || row.date, "workDate").toISOString().slice(0, 10);
  const workType = row.workType || row.work_type || "piece";
  const completedQty = numberValue(row.completedQty, row.completed_qty, row.quantity);
  const qualifiedQty = row.qualifiedQty !== undefined || row.qualified_qty !== undefined ? numberValue(row.qualifiedQty, row.qualified_qty) : completedQty;
  assertApi(qualifiedQty <= completedQty, 400, "VALIDATION_ERROR", "qualifiedQty cannot be greater than completedQty");
  const existing = row.recordNo ? data.workRecords.find((record) => record.recordNo === row.recordNo) : null;
  if (existing && !options.allowUpsert) {
    throw new ApiError(409, "DUPLICATE_RECORD", `recordNo ${row.recordNo} already exists`);
  }
  const item = existing || {
    id: newId("wr-"),
    recordNo: row.recordNo || makeRecordNo(workDate),
    submitterId: user.id,
    submittedAt: nowIso(),
    createdBy: user.id,
    createdAt: nowIso(),
    deletedAt: null
  };
  Object.assign(item, {
    workerId: worker.id,
    workshopId: workshop.id,
    teamId: team.id,
    processId: process?.id || null,
    workType,
    workDate,
    shift: row.shift || "day",
    completedQty,
    qualifiedQty,
    unqualifiedQty: row.unqualifiedQty !== undefined ? numberValue(row.unqualifiedQty) : Math.max(completedQty - qualifiedQty, 0),
    workHours: numberValue(row.workHours, row.work_hours, row.hours),
    overtimeHours: numberValue(row.overtimeHours, row.overtime_hours),
    downtimeHours: numberValue(row.downtimeHours, row.downtime_hours),
    downtimeReason: row.downtimeReason || row.downtime_reason || "",
    trainingHours: numberValue(row.trainingHours, row.training_hours),
    trainingContent: row.trainingContent || row.training_content || "",
    reworkQty: numberValue(row.reworkQty, row.rework_qty),
    reworkReason: row.reworkReason || row.rework_reason || "",
    unitPriceSnapshot: numberValue(row.unitPriceSnapshot, row.unit_price_snapshot, process?.pieceUnitPrice, worker.pieceUnitPrice),
    hourlyRateSnapshot: numberValue(row.hourlyRateSnapshot, row.hourly_rate_snapshot, worker.hourlyRate),
    calculatedWage: calculateWage(row, worker, process),
    status: normalizeWorkRecordStatus(row.status, options.migration ? WORK_RECORD_STATUS.EFFECTIVE : WORK_RECORD_STATUS.PENDING_TEAM_REVIEW),
    isBackfilled: Boolean(row.isBackfilled || row.is_backfilled || options.migration),
    backfillReason: row.backfillReason || row.backfill_reason || (options.migration ? "history migration" : ""),
    remark: row.remark || "",
    updatedBy: user.id,
    updatedAt: nowIso()
  });
  if (!existing) data.workRecords.push(item);
  return { id: item.id, action: existing ? "updated" : "created" };
};

const importWorkshop = (data, row, user, options) => {
  const code = normalizeText(row.code || row.workshopCode, "workshop code", 20).toUpperCase();
  const existing = data.workshops.find((item) => String(item.code).toUpperCase() === code);
  if (existing && !options.allowUpsert) throw new ApiError(409, "DUPLICATE_CODE", `Workshop code ${code} already exists`);
  const item = existing || { id: newId("wsp-"), code, createdBy: user.id, createdAt: nowIso(), deletedAt: null };
  Object.assign(item, {
    name: normalizeText(row.name || row.workshopName, "workshop name", 80),
    managerName: row.managerName || "",
    phone: row.phone || "",
    description: row.description || "",
    status: row.status || "active",
    updatedBy: user.id,
    updatedAt: nowIso()
  });
  if (!existing) data.workshops.push(item);
  return { id: item.id, action: existing ? "updated" : "created" };
};

const importTeam = (data, row, user, options) => {
  const code = normalizeText(row.code || row.teamCode, "team code", 20).toUpperCase();
  const workshop = findWorkshop(data, row.workshopId, row.workshopCode);
  const existing = data.teams.find((item) => String(item.code).toUpperCase() === code && item.workshopId === workshop.id);
  if (existing && !options.allowUpsert) throw new ApiError(409, "DUPLICATE_CODE", `Team code ${code} already exists in workshop`);
  const item = existing || { id: newId("team-"), code, createdBy: user.id, createdAt: nowIso(), deletedAt: null };
  Object.assign(item, {
    name: normalizeText(row.name || row.teamName, "team name", 80),
    workshopId: workshop.id,
    leaderWorkerId: row.leaderWorkerId || null,
    description: row.description || "",
    status: row.status || "active",
    updatedBy: user.id,
    updatedAt: nowIso()
  });
  if (!existing) data.teams.push(item);
  return { id: item.id, action: existing ? "updated" : "created" };
};

const importProcess = (data, row, user, options) => {
  const code = normalizeText(row.code || row.processCode, "process code", 30).toUpperCase();
  const existing = data.processes.find((item) => String(item.code).toUpperCase() === code);
  if (existing && !options.allowUpsert) throw new ApiError(409, "DUPLICATE_CODE", `Process code ${code} already exists`);
  const item = existing || { id: newId("proc-"), code, createdBy: user.id, createdAt: nowIso(), deletedAt: null };
  const workshopIds = row.workshopIds ? toList(row.workshopIds) : [findWorkshop(data, row.workshopId, row.workshopCode).id];
  Object.assign(item, {
    name: normalizeText(row.name || row.processName, "process name", 80),
    workshopIds,
    description: row.description || "",
    pieceUnitPrice: numberValue(row.pieceUnitPrice, row.piece_unit_price),
    standardHours: numberValue(row.standardHours, row.standard_hours),
    status: row.status || "active",
    remark: row.remark || "",
    updatedBy: user.id,
    updatedAt: nowIso()
  });
  if (!existing) data.processes.push(item);
  return { id: item.id, action: existing ? "updated" : "created" };
};

const findWorker = (data, id, code) => {
  const lookups = buildLookups(data);
  const worker = id ? lookups.workers.get(id) : lookups.workersByCode.get(String(code || "").toUpperCase());
  if (!worker) throw new ApiError(400, "WORKER_NOT_FOUND", "Worker not found");
  return worker;
};

const findWorkshop = (data, id, code) => {
  const lookups = buildLookups(data);
  const workshop = id ? lookups.workshops.get(id) : lookups.workshopsByCode.get(String(code || "").toUpperCase());
  if (!workshop) throw new ApiError(400, "WORKSHOP_NOT_FOUND", "Workshop not found");
  return workshop;
};

const findTeam = (data, id, code, workshopId) => {
  const team = id
    ? data.teams.find((item) => item.id === id)
    : data.teams.find((item) => String(item.code).toUpperCase() === String(code || "").toUpperCase() && item.workshopId === workshopId);
  if (!team) throw new ApiError(400, "TEAM_NOT_FOUND", "Team not found");
  return team;
};

const findProcess = (data, id, code) => {
  const lookups = buildLookups(data);
  const process = id ? lookups.processes.get(id) : lookups.processesByCode.get(String(code || "").toUpperCase());
  if (!process) throw new ApiError(400, "PROCESS_NOT_FOUND", "Process not found");
  return process;
};

const calculateWage = (row, worker, process) => {
  if (row.calculatedWage !== undefined || row.calculated_wage !== undefined) {
    return numberValue(row.calculatedWage, row.calculated_wage);
  }
  const workType = row.workType || row.work_type || "piece";
  const completedQty = numberValue(row.completedQty, row.completed_qty, row.quantity);
  const workHours = numberValue(row.workHours, row.work_hours, row.hours);
  const pieceRate = numberValue(row.unitPriceSnapshot, row.unit_price_snapshot, process?.pieceUnitPrice, worker.pieceUnitPrice);
  const hourlyRate = numberValue(row.hourlyRateSnapshot, row.hourly_rate_snapshot, worker.hourlyRate);
  if (workType === "hourly" || workType === "training" || workType === "downtime") {
    return Math.round(workHours * hourlyRate * 100) / 100;
  }
  if (workType === "rework") {
    return Math.round(completedQty * pieceRate * 0.5 * 100) / 100;
  }
  return Math.round(completedQty * pieceRate * 100) / 100;
};

const makeRecordNo = (workDate) => `WR-${workDate.replaceAll("-", "")}-${Date.now()}`;
