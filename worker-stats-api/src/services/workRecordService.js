import {
  ApiError,
  activeOnly,
  assertApi,
  ensurePositiveNumber,
  newId,
  normalizeOptionalText,
  normalizeText,
  nowIso,
  sameId
} from "../utils.js";
import { assertStatisticianWorkshop, assertWorkerScope, filterByDataScope } from "../permissions.js";
import { writeAuditLog } from "./auditService.js";
import { WORK_RECORD_STATUS, isEditableWorkRecordStatus, normalizeWorkRecordStatus } from "../work-record-status.js";

export const listWorkRecords = (data, user, query) => {
  let items = data.workRecords.filter(activeOnly);
  if (query.workerId) items = items.filter((item) => sameId(item.workerId, query.workerId));
  if (query.workshopId) items = items.filter((item) => sameId(item.workshopId, query.workshopId));
  if (query.teamId) items = items.filter((item) => sameId(item.teamId, query.teamId));
  if (query.status) {
    const status = normalizeWorkRecordStatus(query.status);
    items = items.filter((item) => normalizeWorkRecordStatus(item.status) === status);
  }
  if (query.from) items = items.filter((item) => item.workDate >= query.from);
  if (query.to) items = items.filter((item) => item.workDate <= query.to);
  items = filterByDataScope(user, items, (item) => ({
    workshopId: item.workshopId,
    teamId: item.teamId,
    workerId: item.workerId
  }));
  return paginate(items, query);
};

export const createWorkRecord = (data, ctx, body) => {
  const worker = getActive(data.workers, body.workerId || ctx.currentUser.workerId, "Worker not found");
  assertWorkerScope(ctx.currentUser, worker);
  assertStatisticianWorkshop(ctx.currentUser, worker.workshopId);
  const team = getActive(data.teams, worker.teamId, "Team not found");
  const process = body.processId ? getActive(data.processes, body.processId, "Process not found") : null;
  if (process) {
    assertApi(process.workshopIds.includes(worker.workshopId), 400, "VALIDATION_ERROR", "Process is not enabled for worker workshop");
    assertApi(process.status === "active", 400, "VALIDATION_ERROR", "Disabled process cannot be used for new work records");
  }

  const workType = normalizeEnum(body.workType, ["piece", "hourly", "overtime", "downtime", "training", "rework"], "piece");
  const workDate = normalizeText(body.workDate, "workDate", 20);
  const shift = normalizeText(body.shift || "day", "shift", 30);
  ensureNoDuplicate(data, worker.id, workDate, shift, process?.id || null, null);

  const now = nowIso();
  const record = {
    id: newId("rec-"),
    recordNo: createRecordNo(data),
    workerId: worker.id,
    workshopId: worker.workshopId,
    teamId: team.id,
    processId: process?.id || null,
    workType,
    workDate,
    shift,
    completedQty: null,
    qualifiedQty: null,
    unqualifiedQty: null,
    workHours: null,
    overtimeType: body.overtimeType || null,
    downtimeStart: body.downtimeStart || null,
    downtimeEnd: body.downtimeEnd || null,
    downtimeReason: normalizeOptionalText(body.downtimeReason, 200),
    trainingStart: body.trainingStart || null,
    trainingEnd: body.trainingEnd || null,
    trainingContent: normalizeOptionalText(body.trainingContent, 300),
    reworkReason: normalizeOptionalText(body.reworkReason, 200),
    unitPriceSnapshot: process?.pieceUnitPrice ?? worker.pieceUnitPrice ?? 0,
    hourlyRateSnapshot: worker.hourlyRate ?? 0,
    calculatedWage: 0,
    submitterId: ctx.currentUser.id,
    submittedAt: now,
    status: normalizeWorkRecordStatus(body.status, WORK_RECORD_STATUS.PENDING_TEAM_REVIEW),
    isBackfilled: Boolean(body.isBackfilled),
    backfillReason: normalizeOptionalText(body.backfillReason, 200),
    remark: normalizeOptionalText(body.remark, 300),
    createdBy: ctx.currentUser.id,
    updatedBy: ctx.currentUser.id,
    createdAt: now,
    updatedAt: now,
    deletedAt: null
  };

  applyWorkRecordPayload(record, body);
  calculateWage(record);
  data.workRecords.push(record);
  writeAuditLog(data, ctx, {
    module: "workRecords",
    action: "create",
    targetType: "workRecord",
    targetId: record.id,
    afterData: record
  });
  return record;
};

export const updateWorkRecord = (data, ctx, id, body) => {
  const record = getActive(data.workRecords, id, "Work record not found");
  const worker = getActive(data.workers, record.workerId, "Worker not found");
  assertWorkerScope(ctx.currentUser, worker);
  assertStatisticianWorkshop(ctx.currentUser, worker.workshopId);
  assertApi(isEditableWorkRecordStatus(record.status), 409, "LOCKED_RECORD", "Effective work records cannot be directly modified");
  const before = { ...record };
  if (body.workerId !== undefined && !sameId(body.workerId, record.workerId)) {
    throw new ApiError(400, "VALIDATION_ERROR", "workerId cannot be changed after creation");
  }
  if (body.workDate !== undefined) record.workDate = normalizeText(body.workDate, "workDate", 20);
  if (body.shift !== undefined) record.shift = normalizeText(body.shift, "shift", 30);
  if (body.processId !== undefined) {
    const process = body.processId ? getActive(data.processes, body.processId, "Process not found") : null;
    if (process) {
      assertApi(process.workshopIds.includes(record.workshopId), 400, "VALIDATION_ERROR", "Process is not enabled for record workshop");
      record.unitPriceSnapshot = process.pieceUnitPrice ?? record.unitPriceSnapshot;
    }
    record.processId = process?.id || null;
  }
  ensureNoDuplicate(data, record.workerId, record.workDate, record.shift, record.processId, record.id);
  if (body.workType !== undefined) {
    record.workType = normalizeEnum(body.workType, ["piece", "hourly", "overtime", "downtime", "training", "rework"], record.workType);
  }
  applyWorkRecordPayload(record, body);
  calculateWage(record);
  if (body.status !== undefined) {
    record.status = normalizeWorkRecordStatus(body.status, record.status);
  }
  record.remark = body.remark !== undefined ? normalizeOptionalText(body.remark, 300) : record.remark;
  record.updatedBy = ctx.currentUser.id;
  record.updatedAt = nowIso();
  writeAuditLog(data, ctx, {
    module: "workRecords",
    action: "update",
    targetType: "workRecord",
    targetId: record.id,
    beforeData: before,
    afterData: record
  });
  return record;
};

export const deleteWorkRecord = (data, ctx, id) => {
  const record = getActive(data.workRecords, id, "Work record not found");
  const worker = getActive(data.workers, record.workerId, "Worker not found");
  assertWorkerScope(ctx.currentUser, worker);
  assertStatisticianWorkshop(ctx.currentUser, worker.workshopId);
  assertApi(isEditableWorkRecordStatus(record.status), 409, "LOCKED_RECORD", "Effective work records require a change request instead of direct delete");
  const before = { ...record };
  record.deletedAt = nowIso();
  record.status = WORK_RECORD_STATUS.VOIDED;
  record.updatedBy = ctx.currentUser.id;
  record.updatedAt = nowIso();
  writeAuditLog(data, ctx, {
    module: "workRecords",
    action: "soft_delete",
    targetType: "workRecord",
    targetId: record.id,
    beforeData: before,
    afterData: record
  });
  return record;
};

const applyWorkRecordPayload = (record, body) => {
  if (["piece", "rework"].includes(record.workType)) {
    const completedQty = ensurePositiveNumber(body.completedQty, "completedQty", true);
    const qualifiedQty = ensurePositiveNumber(body.qualifiedQty, "qualifiedQty", true);
    assertApi(completedQty > 0, 400, "VALIDATION_ERROR", "completedQty must be greater than 0");
    assertApi(qualifiedQty <= completedQty, 400, "VALIDATION_ERROR", "qualifiedQty cannot exceed completedQty");
    record.completedQty = completedQty;
    record.qualifiedQty = qualifiedQty;
    record.unqualifiedQty = completedQty - qualifiedQty;
  }
  if (["hourly", "overtime"].includes(record.workType)) {
    const workHours = ensurePositiveNumber(body.workHours, "workHours", true);
    assertApi(workHours > 0, 400, "VALIDATION_ERROR", "workHours must be greater than 0");
    assertApi(workHours * 2 === Math.round(workHours * 2), 400, "VALIDATION_ERROR", "workHours must increase by 0.5 hour");
    record.workHours = workHours;
  }
  if (record.workType === "downtime") {
    assertApi(body.downtimeStart && body.downtimeEnd, 400, "VALIDATION_ERROR", "downtimeStart and downtimeEnd are required");
    assertApi(new Date(body.downtimeEnd).getTime() > new Date(body.downtimeStart).getTime(), 400, "VALIDATION_ERROR", "downtimeEnd must be after downtimeStart");
    record.downtimeStart = body.downtimeStart;
    record.downtimeEnd = body.downtimeEnd;
    record.workHours = hourDiff(body.downtimeStart, body.downtimeEnd);
  }
  if (record.workType === "training") {
    assertApi(body.trainingStart && body.trainingEnd, 400, "VALIDATION_ERROR", "trainingStart and trainingEnd are required");
    assertApi(new Date(body.trainingEnd).getTime() > new Date(body.trainingStart).getTime(), 400, "VALIDATION_ERROR", "trainingEnd must be after trainingStart");
    record.trainingStart = body.trainingStart;
    record.trainingEnd = body.trainingEnd;
    record.trainingContent = normalizeOptionalText(body.trainingContent, 300);
    record.workHours = hourDiff(body.trainingStart, body.trainingEnd);
  }
  if (body.backfillReason !== undefined) record.backfillReason = normalizeOptionalText(body.backfillReason, 200);
  if (body.isBackfilled !== undefined) record.isBackfilled = Boolean(body.isBackfilled);
};

const calculateWage = (record) => {
  if (record.workType === "piece") {
    record.calculatedWage = roundMoney((record.qualifiedQty || 0) * (record.unitPriceSnapshot || 0));
    return;
  }
  if (record.workType === "rework") {
    record.calculatedWage = roundMoney((record.qualifiedQty || 0) * (record.unitPriceSnapshot || 0) * 0.5);
    return;
  }
  if (record.workType === "overtime") {
    const multiplier = record.overtimeType === "holiday" ? 3 : record.overtimeType === "weekend" ? 2 : 1.5;
    record.calculatedWage = roundMoney((record.workHours || 0) * (record.hourlyRateSnapshot || 0) * multiplier);
    return;
  }
  if (record.workType === "downtime") {
    record.calculatedWage = roundMoney((record.workHours || 0) * (record.hourlyRateSnapshot || 0) * 0.8);
    return;
  }
  record.calculatedWage = roundMoney((record.workHours || 0) * (record.hourlyRateSnapshot || 0));
};

const ensureNoDuplicate = (data, workerId, workDate, shift, processId, currentId) => {
  const exists = data.workRecords.some(
    (record) =>
      activeOnly(record) &&
      sameId(record.workerId, workerId) &&
      record.workDate === workDate &&
      record.shift === shift &&
      sameId(record.processId || "", processId || "") &&
      !sameId(record.id, currentId)
  );
  assertApi(!exists, 409, "DUPLICATE_WORK_RECORD", "Same worker/date/shift/process cannot be submitted repeatedly");
};

const createRecordNo = (data) => {
  const today = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const count = data.workRecords.filter((record) => String(record.recordNo || "").startsWith(`WR${today}`)).length + 1;
  return `WR${today}${String(count).padStart(4, "0")}`;
};

const getActive = (items, id, message) => {
  const item = items.find((candidate) => sameId(candidate.id, id) && activeOnly(candidate));
  if (!item) {
    throw new ApiError(404, "NOT_FOUND", message);
  }
  return item;
};

const normalizeEnum = (value, allowed, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  const text = String(value);
  assertApi(allowed.includes(text), 400, "VALIDATION_ERROR", `Value must be one of: ${allowed.join(", ")}`);
  return text;
};

const hourDiff = (start, end) => roundMoney((new Date(end).getTime() - new Date(start).getTime()) / 3600000);

const roundMoney = (value) => Math.round(Number(value || 0) * 100) / 100;

const paginate = (items, query) => {
  const offset = Math.max(Number.parseInt(query.offset || "0", 10) || 0, 0);
  const limit = Math.min(Math.max(Number.parseInt(query.limit || "50", 10) || 50, 1), 200);
  return {
    items: items.slice(offset, offset + limit),
    meta: { total: items.length, offset, limit, hasMore: offset + limit < items.length }
  };
};
