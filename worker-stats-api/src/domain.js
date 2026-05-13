import { ApiError, assertApi, deepClone, newId, nowIso, sameId, toArray } from "./utils.js";
import { filterByDataScope } from "./permissions.js";
import { WORK_RECORD_STATUS, normalizeWorkRecordStatus } from "./work-record-status.js";

const effectiveStatuses = new Set([WORK_RECORD_STATUS.EFFECTIVE, "archived"]);

export const ensureCollections = (data) => {
  for (const key of [
    "users",
    "workshops",
    "teams",
    "workers",
    "processes",
    "workRecords",
    "reports",
    "reportReviews",
    "backupRecords",
    "migrationJobs",
    "importJobs",
    "auditLogs",
    "sessions",
    "systemSettings"
  ]) {
    if (!Array.isArray(data[key])) {
      data[key] = [];
    }
  }
  return data;
};

export const addAuditLog = (data, user, module, action, targetType, targetId, afterData = null, result = "success") => {
  ensureCollections(data);
  data.auditLogs.push({
    id: newId("log-"),
    userId: user?.id || null,
    username: user?.username || "system",
    module,
    action,
    targetType,
    targetId,
    beforeData: null,
    afterData,
    result,
    ipAddress: "",
    createdAt: nowIso()
  });
};

export const getSetting = (data, key, defaultValue = undefined) => {
  ensureCollections(data);
  const item = data.systemSettings.find((setting) => setting.key === key && !setting.deletedAt);
  return item ? item.value : defaultValue;
};

export const upsertSetting = (data, key, value, type, description, user) => {
  ensureCollections(data);
  const existing = data.systemSettings.find((setting) => setting.key === key && !setting.deletedAt);
  if (existing) {
    existing.value = value;
    existing.type = type || existing.type;
    existing.description = description || existing.description;
    existing.updatedBy = user?.id || "system";
    existing.updatedAt = nowIso();
    return existing;
  }
  const item = {
    id: newId("set-"),
    key,
    value,
    type: type || typeof value,
    description: description || "",
    updatedBy: user?.id || "system",
    updatedAt: nowIso(),
    deletedAt: null
  };
  data.systemSettings.push(item);
  return item;
};

export const parseDateOnly = (value, field = "date") => {
  assertApi(value, 400, "VALIDATION_ERROR", `${field} is required`);
  const text = String(value).slice(0, 10);
  assertApi(/^\d{4}-\d{2}-\d{2}$/.test(text), 400, "VALIDATION_ERROR", `${field} must be YYYY-MM-DD`);
  const date = new Date(`${text}T00:00:00.000Z`);
  assertApi(!Number.isNaN(date.getTime()), 400, "VALIDATION_ERROR", `${field} is invalid`);
  return date;
};

export const formatDateOnly = (date) => date.toISOString().slice(0, 10);

export const addDays = (date, days) => {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
};

export const addMonths = (date, months) => {
  const copy = new Date(date.getTime());
  copy.setUTCMonth(copy.getUTCMonth() + months);
  return copy;
};

export const resolvePeriod = ({ period, reportType, date, startDate, endDate }) => {
  const type = normalizePeriod(period || reportType || "daily");
  if (type === "custom") {
    const start = parseDateOnly(startDate, "startDate");
    const end = parseDateOnly(endDate, "endDate");
    assertApi(start <= end, 400, "VALIDATION_ERROR", "startDate must be before or equal to endDate");
    return { type, startDate: formatDateOnly(start), endDate: formatDateOnly(end) };
  }

  const base = parseDateOnly(date || startDate || formatDateOnly(new Date()), "date");
  if (type === "daily") {
    return { type, startDate: formatDateOnly(base), endDate: formatDateOnly(base) };
  }
  if (type === "weekly") {
    const day = base.getUTCDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const start = addDays(base, diffToMonday);
    return { type, startDate: formatDateOnly(start), endDate: formatDateOnly(addDays(start, 6)) };
  }
  if (type === "monthly") {
    const start = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), 1));
    const end = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0));
    return { type, startDate: formatDateOnly(start), endDate: formatDateOnly(end) };
  }
  if (type === "quarterly") {
    const quarterStartMonth = Math.floor(base.getUTCMonth() / 3) * 3;
    const start = new Date(Date.UTC(base.getUTCFullYear(), quarterStartMonth, 1));
    const end = new Date(Date.UTC(base.getUTCFullYear(), quarterStartMonth + 3, 0));
    return { type, startDate: formatDateOnly(start), endDate: formatDateOnly(end) };
  }
  if (type === "yearly") {
    return {
      type,
      startDate: `${base.getUTCFullYear()}-01-01`,
      endDate: `${base.getUTCFullYear()}-12-31`
    };
  }
  throw new ApiError(400, "VALIDATION_ERROR", `Unsupported period ${type}`);
};

export const normalizePeriod = (value) => {
  const text = String(value || "daily").toLowerCase();
  const aliases = {
    day: "daily",
    daily: "daily",
    week: "weekly",
    weekly: "weekly",
    month: "monthly",
    monthly: "monthly",
    quarter: "quarterly",
    quarterly: "quarterly",
    year: "yearly",
    yearly: "yearly",
    custom: "custom"
  };
  return aliases[text] || text;
};

export const numberValue = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== "") {
      const number = Number(value);
      return Number.isFinite(number) ? number : 0;
    }
  }
  return 0;
};

export const recordDate = (record) => String(record.workDate || record.work_date || record.date || "").slice(0, 10);

export const isEffectiveRecord = (record) => effectiveStatuses.has(normalizeWorkRecordStatus(record.status, WORK_RECORD_STATUS.PENDING_TEAM_REVIEW)) && !record.deletedAt;

export const buildLookups = (data) => {
  ensureCollections(data);
  return {
    workshops: new Map(data.workshops.map((item) => [item.id, item])),
    workshopsByCode: new Map(data.workshops.map((item) => [String(item.code).toUpperCase(), item])),
    teams: new Map(data.teams.map((item) => [item.id, item])),
    workers: new Map(data.workers.map((item) => [item.id, item])),
    workersByCode: new Map(data.workers.map((item) => [String(item.code).toUpperCase(), item])),
    processes: new Map(data.processes.map((item) => [item.id, item])),
    processesByCode: new Map(data.processes.map((item) => [String(item.code).toUpperCase(), item]))
  };
};

export const recordScope = (record) => ({
  workerId: record.workerId || record.worker_id || null,
  teamId: record.teamId || record.team_id || null,
  workshopId: record.workshopId || record.workshop_id || null,
  processId: record.processId || record.process_id || null
});

export const filterRecordsForStatistics = (data, options, user) => {
  ensureCollections(data);
  const period = resolvePeriod(options);
  let records = data.workRecords.filter(isEffectiveRecord).filter((record) => {
    const date = recordDate(record);
    return date >= period.startDate && date <= period.endDate;
  });

  records = filterByDataScope(user, records, recordScope);

  const scopeType = String(options.scopeType || "factory").toLowerCase();
  const scopeId = options.scopeId || "";
  if (scopeType !== "factory") {
    records = records.filter((record) => {
      const scope = recordScope(record);
      if (scopeType === "workshop") return sameId(scope.workshopId, scopeId);
      if (scopeType === "team") return sameId(scope.teamId, scopeId);
      if (scopeType === "worker") return sameId(scope.workerId, scopeId);
      if (scopeType === "process") return sameId(scope.processId, scopeId);
      return false;
    });
  }

  return { period, records };
};

export const summarizeRecords = (records) => {
  const totals = blankTotals();
  for (const record of records) {
    accumulateTotals(totals, record);
  }
  finalizeTotals(totals);
  return totals;
};

export const blankTotals = () => ({
  recordCount: 0,
  completedQty: 0,
  qualifiedQty: 0,
  unqualifiedQty: 0,
  workHours: 0,
  overtimeHours: 0,
  downtimeHours: 0,
  trainingHours: 0,
  reworkQty: 0,
  totalWorkload: 0,
  calculatedWage: 0,
  unqualifiedRate: 0,
  averageWorkload: 0
});

export const accumulateTotals = (target, record) => {
  const completedQty = numberValue(record.completedQty, record.completed_qty, record.completedQuantity);
  const qualifiedQty = numberValue(record.qualifiedQty, record.qualified_qty, record.qualifiedQuantity);
  const unqualifiedQty = numberValue(record.unqualifiedQty, record.unqualified_qty, completedQty - qualifiedQty);
  const workHours = numberValue(record.workHours, record.work_hours, record.hours);
  const downtimeHours = numberValue(record.downtimeHours, record.downtime_hours, record.workType === "downtime" ? workHours : 0);
  const trainingHours = numberValue(record.trainingHours, record.training_hours, record.workType === "training" ? workHours : 0);
  const reworkQty = numberValue(record.reworkQty, record.rework_qty, record.workType === "rework" ? completedQty : 0);

  target.recordCount += 1;
  target.completedQty += completedQty;
  target.qualifiedQty += qualifiedQty;
  target.unqualifiedQty += Math.max(unqualifiedQty, 0);
  target.workHours += workHours;
  target.overtimeHours += numberValue(record.overtimeHours, record.overtime_hours);
  target.downtimeHours += downtimeHours;
  target.trainingHours += trainingHours;
  target.reworkQty += reworkQty;
  target.calculatedWage += numberValue(record.calculatedWage, record.calculated_wage, record.wage);
  target.totalWorkload += completedQty + reworkQty;
};

export const finalizeTotals = (target) => {
  target.completedQty = round(target.completedQty);
  target.qualifiedQty = round(target.qualifiedQty);
  target.unqualifiedQty = round(target.unqualifiedQty);
  target.workHours = round(target.workHours);
  target.overtimeHours = round(target.overtimeHours);
  target.downtimeHours = round(target.downtimeHours);
  target.trainingHours = round(target.trainingHours);
  target.reworkQty = round(target.reworkQty);
  target.totalWorkload = round(target.totalWorkload);
  target.calculatedWage = round(target.calculatedWage);
  target.unqualifiedRate = target.completedQty > 0 ? round(target.unqualifiedQty / target.completedQty, 4) : 0;
  target.averageWorkload = target.recordCount > 0 ? round(target.totalWorkload / target.recordCount, 2) : 0;
  return target;
};

export const round = (value, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
};

export const cloneForReport = (value) => deepClone(value);

export const assertRows = (rows) => {
  assertApi(Array.isArray(rows), 400, "VALIDATION_ERROR", "rows must be an array");
  assertApi(rows.length > 0, 400, "VALIDATION_ERROR", "rows cannot be empty");
  assertApi(rows.length <= 10000, 400, "VALIDATION_ERROR", "rows cannot exceed 10000 records per request");
  return rows;
};

export const toList = (value) => {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === null || value === "") return [];
  return String(value).split(",").map((item) => item.trim()).filter(Boolean);
};
