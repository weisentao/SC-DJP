import {
  assertCanAdminApproveDelete,
  assertCanApproveTeam,
  assertCanApproveWorkshop,
  assertCanModifyPendingRecord,
  assertCanSeeRecord,
  assertCanSubmitForWorker,
  canSeeRecord,
  hasRole,
  isAdmin
} from "./auth.js";
import {
  ApiError,
  activeOnly,
  assertApi,
  deepClone,
  ensurePositiveNumber,
  newId,
  normalizeOptionalText,
  normalizeText,
  nowIso,
  sameId
} from "./utils.js";
import {
  CANONICAL_WORK_RECORD_STATUSES,
  WORK_RECORD_STATUS,
  WORK_RECORD_STATUS_MAPPING,
  isEditableWorkRecordStatus,
  normalizeWorkRecordStatus
} from "./work-record-status.js";

export const WORK_TYPES = ["piece", "hourly", "overtime", "downtime", "training", "rework"];
export const WORK_RECORD_STATUSES = CANONICAL_WORK_RECORD_STATUSES;
export const CHANGE_REQUEST_STATUSES = [
  "pending_workshop_review",
  "pending_admin_review",
  "approved",
  "rejected"
];

const EDITABLE_FIELDS = [
  "workType",
  "workDate",
  "shift",
  "workshopId",
  "teamId",
  "processId",
  "completedQty",
  "qualifiedQty",
  "workHours",
  "overtimeType",
  "downtimeStart",
  "downtimeEnd",
  "downtimeReason",
  "trainingStart",
  "trainingEnd",
  "trainingContent",
  "trainingDepartment",
  "reworkReason",
  "remark",
  "backfillReason"
];

export class WorkRecordService {
  constructor(store) {
    this.store = store;
  }

  create(user, input) {
    return this.store.transaction((data) => {
      const normalized = normalizeRecordInput(data, input, user);
      const worker = findActiveById(data.workers, normalized.workerId, "Worker");
      assertCanSubmitForWorker(user, worker);
      const now = nowIso();
      const record = {
        id: newId("wr-"),
        recordNo: nextRecordNo(data),
        ...normalized,
        unitPriceSnapshot: normalized.priceSnapshot.unitPrice,
        hourlyRateSnapshot: normalized.priceSnapshot.hourlyRate,
        wageRuleSnapshot: normalized.wageRuleSnapshot,
        calculatedWage: normalized.calculatedWage,
        submitterId: user.id,
        submittedAt: now,
        status: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
        approvalRecords: [],
        version: 1,
        createdBy: user.id,
        updatedBy: user.id,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
      };
      delete record.priceSnapshot;
      data.workRecords.push(record);
      addAuditLog(data, user, "work_records", "create", "work_record", record.id, null, record);
      return deepClone(record);
    });
  }

  parseQrCode(user, input = {}) {
    const data = this.store.getData();
    const parsed = parseQrPayload(input.code || input.qrCode || input.text || "");
    const worker = findWorkerByToken(data, parsed.worker);
    const process = findProcessByToken(data, parsed.process);
    assertApi(worker, 404, "QR_WORKER_NOT_FOUND", "QR code worker was not found");
    assertApi(process, 404, "QR_PROCESS_NOT_FOUND", "QR code process was not found");
    assertCanSubmitForWorker(user, worker);
    const workshop = findActiveById(data.workshops, worker.workshopId, "Workshop");
    const team = findActiveById(data.teams, worker.teamId, "Team");
    assertApi(process.workshopIds.includes(workshop.id), 409, "QR_PROCESS_SCOPE_CONFLICT", "QR code process is not enabled for worker workshop");
    return deepClone({
      code: parsed.raw,
      worker: pickDisplay(worker, ["id", "code", "name", "workshopId", "teamId", "position"]),
      process: pickDisplay(process, ["id", "code", "name", "pieceUnitPrice", "standardHours", "workshopIds"]),
      workshop: pickDisplay(workshop, ["id", "code", "name"]),
      team: pickDisplay(team, ["id", "code", "name"]),
      shift: parsed.shift || null,
      workDate: parsed.workDate || null
    });
  }

  syncMobileBatch(user, input = {}) {
    const records = Array.isArray(input.records) ? input.records : [];
    assertApi(records.length > 0, 400, "VALIDATION_ERROR", "records must contain at least one item");
    assertApi(records.length <= 100, 400, "VALIDATION_ERROR", "records cannot exceed 100 items per sync");
    return this.store.transaction((data) => {
      const results = [];
      for (const item of records) {
        const clientId = normalizeOptionalText(item.clientId || item.localId || item.id, 100) || newId("client-");
        try {
          const localVersion = Number(item.version || item.localVersion || 1);
          const serverRecord = item.serverRecordId ? data.workRecords.find((record) => sameId(record.id, item.serverRecordId) && activeOnly(record)) : null;
          if (serverRecord && Number(serverRecord.version || 1) !== localVersion) {
            results.push(buildSyncConflictResult(data, clientId, item, serverRecord));
            continue;
          }
          const normalized = normalizeRecordInput(data, item, user);
          const worker = findActiveById(data.workers, normalized.workerId, "Worker");
          assertCanSubmitForWorker(user, worker);
          const duplicates = data.workRecords
            .filter(activeOnly)
            .filter((record) => isPotentialDuplicate(record, normalized));
          if (duplicates.length && item.allowDuplicate !== true && item.conflictPolicy !== "allow_duplicate") {
            results.push(buildSyncConflictResult(data, clientId, item, duplicates[0], normalized, "duplicate"));
            continue;
          }
          const now = nowIso();
          const record = {
            id: newId("wr-"),
            recordNo: nextRecordNo(data),
            ...normalized,
            unitPriceSnapshot: normalized.priceSnapshot.unitPrice,
            hourlyRateSnapshot: normalized.priceSnapshot.hourlyRate,
            wageRuleSnapshot: normalized.wageRuleSnapshot,
            calculatedWage: normalized.calculatedWage,
            submitterId: user.id,
            submittedAt: now,
            status: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
            approvalRecords: [],
            version: 1,
            createdBy: user.id,
            updatedBy: user.id,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            clientId,
            syncSource: "mobile"
          };
          delete record.priceSnapshot;
          data.workRecords.push(record);
          addAuditLog(data, user, "mobile_sync", "create", "work_record", record.id, null, record);
          results.push({
            clientId,
            status: "success",
            message: "同步成功，已进入班组长审核",
            serverRecord: deepClone(record)
          });
        } catch (error) {
          results.push({
            clientId,
            status: "failed",
            code: error.code || "SYNC_FAILED",
            message: error.message || "同步失败"
          });
        }
      }
      return {
        results,
        summary: {
          total: results.length,
          success: results.filter((item) => item.status === "success").length,
          failed: results.filter((item) => item.status === "failed").length,
          conflict: results.filter((item) => item.status === "conflict").length
        }
      };
    });
  }

  statusOptions() {
    return deepClone({
      canonical: WORK_RECORD_STATUSES,
      legacyMapping: WORK_RECORD_STATUS_MAPPING,
      mobileAliases: {
        team_pending: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
        supervisor_pending: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW
      }
    });
  }

  parseQrCode(user, input = {}) {
    const data = this.store.getData();
    const parsed = parseMobileQrPayload(input);
    const errors = [...parsed.errors];
    const worker = resolveQrWorker(data, parsed.fields.workerToken, errors);
    const process = resolveQrProcess(data, parsed.fields.processToken, worker, errors);
    const shift = parsed.fields.shift ? normalizeOptionalText(parsed.fields.shift, 30) : "";
    const workDate = parseQrWorkDate(parsed.fields.workDate, errors);

    if (!shift) {
      errors.push(fieldError("SHIFT_REQUIRED", "shift", "QR code must include shift"));
    }
    if (parsed.fields.expiresAt && isExpired(parsed.fields.expiresAt)) {
      errors.push(fieldError("QR_EXPIRED", "expiresAt", "QR code has expired"));
    }
    if (worker) {
      try {
        assertCanSubmitForWorker(user, worker);
      } catch (error) {
        errors.push(fieldError(error.code || "FORBIDDEN", "workerCode", error.message));
      }
    }

    const workshop = worker ? data.workshops.find((item) => sameId(item.id, worker.workshopId)) : null;
    const team = worker ? data.teams.find((item) => sameId(item.id, worker.teamId)) : null;
    return deepClone({
      valid: errors.length === 0,
      code: parsed.raw,
      fields: {
        workerCode: worker?.code || parsed.fields.workerToken || "",
        workerId: worker?.id || null,
        processCode: process?.code || parsed.fields.processToken || "",
        processId: process?.id || null,
        shift,
        workDate
      },
      worker: worker ? pickDisplay(worker, ["id", "code", "name", "workshopId", "teamId", "position", "status"]) : null,
      process: process ? pickDisplay(process, ["id", "code", "name", "pieceUnitPrice", "standardHours", "workshopIds", "status"]) : null,
      workshop: workshop ? pickDisplay(workshop, ["id", "code", "name", "status"]) : null,
      team: team ? pickDisplay(team, ["id", "code", "name", "status"]) : null,
      errors
    });
  }

  syncMobileBatch(user, input = {}) {
    const records = Array.isArray(input.records) ? input.records : [];
    assertApi(records.length > 0, 400, "VALIDATION_ERROR", "records must contain at least one item");
    assertApi(records.length <= 200, 400, "VALIDATION_ERROR", "records cannot exceed 200 items per sync");
    return this.store.transaction((data) => {
      const batchId = normalizeOptionalText(input.batchId, 100) || newId("sync-");
      const syncedAt = nowIso();
      const results = records.map((record, index) => syncOneOfflineRecord(data, user, record, { batchId, syncedAt, index }));
      const payload = summarizeSyncResults(batchId, records.length, results, syncedAt);
      addAuditLog(data, user, "work_records", "mobile_sync", "sync_batch", batchId, null, {
        status: payload.status,
        receivedCount: payload.summary.receivedCount,
        successCount: payload.summary.successCount,
        updatedCount: payload.summary.updatedCount,
        duplicateCount: payload.summary.duplicateCount,
        conflictCount: payload.summary.conflictCount,
        failureCount: payload.summary.failureCount
      });
      return deepClone(payload);
    });
  }

  list(user, query = {}) {
    const data = this.store.getData();
    const records = data.workRecords
      .filter(activeOnly)
      .filter((record) => canSeeRecord(user, record))
      .filter((record) => filterRecord(record, query))
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    const page = paginate(records, query);
    return {
      items: deepClone(page.items),
      meta: page.meta
    };
  }

  get(user, id) {
    const data = this.store.getData();
    const record = data.workRecords.find((item) => item.id === id);
    assertCanSeeRecord(user, record);
    const approvals = data.approvalRecords.filter((item) => item.workRecordId === id);
    const changeRequests = data.changeRequests.filter((item) => item.workRecordId === id);
    return deepClone({ ...record, approvals, changeRequests });
  }

  updatePending(user, id, input) {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      assertApi(
        isEditableWorkRecordStatus(record.status),
        409,
        "INVALID_STATUS",
        "Only pending or rejected records can be edited directly"
      );
      assertCanModifyPendingRecord(user, record);
      const before = deepClone(record);
      const normalized = normalizeRecordInput(data, { ...pickRecordFields(record), ...pickAllowed(input, EDITABLE_FIELDS), workerId: record.workerId }, user);
      Object.assign(record, normalized, {
        unitPriceSnapshot: normalized.priceSnapshot.unitPrice,
        hourlyRateSnapshot: normalized.priceSnapshot.hourlyRate,
        wageRuleSnapshot: normalized.wageRuleSnapshot,
        calculatedWage: normalized.calculatedWage,
        status: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
        version: record.version + 1,
        updatedBy: user.id,
        updatedAt: nowIso()
      });
      delete record.priceSnapshot;
      addAuditLog(data, user, "work_records", "update_pending", "work_record", record.id, before, record);
      return deepClone(record);
    });
  }

  deletePending(user, id, reason = "") {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      assertApi(
        isEditableWorkRecordStatus(record.status),
        409,
        "INVALID_STATUS",
        "Only pending or rejected records can be deleted directly"
      );
      assertCanModifyPendingRecord(user, record);
      const before = deepClone(record);
      record.voidedAt = nowIso();
      record.status = WORK_RECORD_STATUS.VOIDED;
      record.voidReason = normalizeOptionalText(reason, 300);
      record.updatedBy = user.id;
      record.updatedAt = nowIso();
      addAuditLog(data, user, "work_records", "delete_pending", "work_record", record.id, before, record);
      return deepClone(record);
    });
  }

  approveTeam(user, id, input = {}) {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      assertCanApproveTeam(user, record);
      assertApi(normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.PENDING_TEAM_REVIEW, 409, "INVALID_STATUS", "Record is not waiting for team leader review");
      return approveRecord(data, user, record, "team_leader", input);
    });
  }

  approveWorkshop(user, id, input = {}) {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      assertCanApproveWorkshop(user, record);
      assertApi(normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW, 409, "INVALID_STATUS", "Record is not waiting for workshop manager review");
      return approveRecord(data, user, record, "workshop_manager", input);
    });
  }

  batchApprove(user, input = {}) {
    const ids = Array.isArray(input.ids) ? input.ids : [];
    assertApi(ids.length > 0, 400, "VALIDATION_ERROR", "ids must contain at least one record id");
    return this.store.transaction((data) => {
      const results = [];
      for (const id of ids) {
        const record = getActiveRecord(data, id);
        assertCanSeeRecord(user, record);
        if (normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.PENDING_TEAM_REVIEW) {
          assertCanApproveTeam(user, record);
          results.push(approveRecord(data, user, record, "team_leader", input));
        } else if (normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW) {
          assertCanApproveWorkshop(user, record);
          results.push(approveRecord(data, user, record, "workshop_manager", input));
        } else {
          throw new ApiError(409, "INVALID_STATUS", `Record ${id} is not waiting for approval`);
        }
      }
      return deepClone(results);
    });
  }

  requestChange(user, id, input = {}) {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      assertApi(normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.EFFECTIVE, 409, "INVALID_STATUS", "Only effective records can enter change flow");
      if (!(isAdmin(user) || (hasRole(user, "team_leader") && sameId(user.teamId, record.teamId)))) {
        throw new ApiError(403, "FORBIDDEN", "Effective record changes must be started by the team leader");
      }
      const afterDraft = normalizeRecordInput(data, { ...pickRecordFields(record), ...pickAllowed(input.afterData || {}, EDITABLE_FIELDS), workerId: record.workerId }, user);
      const now = nowIso();
      const before = deepClone(record);
      const request = {
        id: newId("cr-"),
        requestNo: nextChangeRequestNo(data),
        workRecordId: record.id,
        requestType: "change",
        reason: normalizeText(input.reason, "reason", 300),
        beforeData: before,
        afterData: toChangeAfterData(afterDraft),
        requesterId: user.id,
        status: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW,
        approvals: [],
        createdBy: user.id,
        updatedBy: user.id,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
      };
      record.status = WORK_RECORD_STATUS.CHANGE_PENDING;
      record.updatedBy = user.id;
      record.updatedAt = now;
      data.changeRequests.push(request);
      addAuditLog(data, user, "change_requests", "request_change", "work_record", record.id, before, { record, request });
      return deepClone(request);
    });
  }

  requestDelete(user, id, input = {}) {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      assertApi(normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.EFFECTIVE, 409, "INVALID_STATUS", "Only effective records can enter delete flow");
      if (!(isAdmin(user) || (hasRole(user, "workshop_manager") && sameId(user.workshopId, record.workshopId)))) {
        throw new ApiError(403, "FORBIDDEN", "Delete requests must be started by the workshop manager");
      }
      const now = nowIso();
      const before = deepClone(record);
      const request = {
        id: newId("cr-"),
        requestNo: nextChangeRequestNo(data),
        workRecordId: record.id,
        requestType: "delete",
        reason: normalizeText(input.reason, "reason", 300),
        beforeData: before,
        afterData: null,
        requesterId: user.id,
        status: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW,
        approvals: [],
        createdBy: user.id,
        updatedBy: user.id,
        createdAt: now,
        updatedAt: now,
        deletedAt: null
      };
      record.status = WORK_RECORD_STATUS.DELETE_PENDING;
      record.updatedBy = user.id;
      record.updatedAt = now;
      data.changeRequests.push(request);
      addAuditLog(data, user, "change_requests", "request_delete", "work_record", record.id, before, { record, request });
      return deepClone(request);
    });
  }

  approveChangeRequest(user, id, input = {}) {
    return this.store.transaction((data) => {
      const request = getActiveChangeRequest(data, id);
      const record = getActiveRecord(data, request.workRecordId);
      assertCanSeeRecord(user, record);
      const approve = parseApprovalAction(input.action);
      if (request.requestType === "change") {
        assertCanApproveWorkshop(user, record);
        assertApi(request.status === WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW, 409, "INVALID_STATUS", "Change request is not waiting for workshop approval");
        return finishChangeRequest(data, user, record, request, approve, "workshop_manager", input.opinion);
      }
      if (request.requestType === "delete") {
        if (request.status === WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW) {
          assertCanApproveWorkshop(user, record);
          return finishDeleteWorkshopStep(data, user, record, request, approve, input.opinion);
        }
        if (request.status === "pending_admin_review") {
          assertCanAdminApproveDelete(user);
          return finishChangeRequest(data, user, record, request, approve, "system_admin", input.opinion);
        }
      }
      throw new ApiError(409, "INVALID_STATUS", "Change request cannot be approved in current status");
    });
  }

  cancelChangeRequest(user, id, input = {}) {
    return this.store.transaction((data) => {
      const request = getActiveChangeRequest(data, id);
      const record = getActiveRecord(data, request.workRecordId);
      assertCanSeeRecord(user, record);
      if (!(isAdmin(user) || sameId(user.id, request.requesterId))) {
        throw new ApiError(403, "FORBIDDEN", "Only requester or admin can cancel a change request");
      }
      assertApi(["pending_workshop_review", "pending_admin_review"].includes(request.status), 409, "INVALID_STATUS", "Only pending requests can be cancelled");
      const before = deepClone({ record, request });
      const now = nowIso();
      request.status = "rejected";
      request.cancelledBy = user.id;
      request.cancelledAt = now;
      request.cancelReason = normalizeOptionalText(input.reason, 300);
      request.updatedBy = user.id;
      request.updatedAt = now;
      record.status = WORK_RECORD_STATUS.EFFECTIVE;
      record.updatedBy = user.id;
      record.updatedAt = now;
      addAuditLog(data, user, "change_requests", "cancel", "change_request", request.id, before, { record, request });
      return deepClone(request);
    });
  }

  undoApproval(user, id, input = {}) {
    return this.store.transaction((data) => {
      const record = getActiveRecord(data, id);
      assertCanSeeRecord(user, record);
      const now = nowIso();
      const latestApproval = [...data.approvalRecords]
        .filter((item) => item.workRecordId === record.id && item.action === "approved")
        .sort((left, right) => right.approvedAt.localeCompare(left.approvedAt))[0];
      assertApi(latestApproval, 409, "NO_APPROVAL_TO_UNDO", "No approval can be undone");
      assertApi(sameId(latestApproval.approverId, user.id), 403, "FORBIDDEN", "Only the original approver can undo approval");
      assertApi(nowMs(now) - nowMs(latestApproval.approvedAt) <= 24 * 60 * 60 * 1000, 409, "UNDO_EXPIRED", "Approval can only be undone within 24 hours");
      const before = deepClone(record);
      record.status = latestApproval.fromStatus;
      record.updatedBy = user.id;
      record.updatedAt = now;
      const approval = addApprovalRecord(data, user, record, latestApproval.approvalLevel, "undo", input.reason || "undo approval", before.status, record.status);
      addAuditLog(data, user, "approval_records", "undo", "work_record", record.id, before, { record, approval });
      return deepClone(record);
    });
  }

  effectiveSummary(user, query = {}) {
    const data = this.store.getData();
    const records = data.workRecords
      .filter(activeOnly)
      .filter((record) => normalizeWorkRecordStatus(record.status) === WORK_RECORD_STATUS.EFFECTIVE)
      .filter((record) => canSeeRecord(user, record))
      .filter((record) => filterRecord(record, query));
    const totals = {
      recordCount: records.length,
      completedQty: sum(records, "completedQty"),
      qualifiedQty: sum(records, "qualifiedQty"),
      unqualifiedQty: sum(records, "unqualifiedQty"),
      workHours: sum(records, "workHours"),
      calculatedWage: roundMoney(sum(records, "calculatedWage"))
    };
    const byWorker = groupSummary(records, "workerId");
    const byTeam = groupSummary(records, "teamId");
    const byWorkshop = groupSummary(records, "workshopId");
    const byProcess = groupSummary(records, "processId");
    return deepClone({ totals, byWorker, byTeam, byWorkshop, byProcess });
  }

  auditTrail(user, id) {
    const data = this.store.getData();
    const record = getActiveRecord(data, id);
    assertCanSeeRecord(user, record);
    return deepClone({
      record,
      approvals: data.approvalRecords.filter((item) => item.workRecordId === id),
      changeRequests: data.changeRequests.filter((item) => item.workRecordId === id),
      auditLogs: data.auditLogs.filter((item) => item.targetId === id || item.afterData?.request?.workRecordId === id)
    });
  }
}

const normalizeRecordInput = (data, input, user) => {
  const worker = findActiveById(data.workers, input.workerId, "Worker");
  const workType = normalizeEnum(input.workType, "workType", WORK_TYPES);
  const workDate = normalizeDate(input.workDate, "workDate");
  const shift = normalizeText(input.shift, "shift", 30);
  const workshopId = input.workshopId || worker.workshopId;
  const teamId = input.teamId || worker.teamId;
  const workshop = findActiveById(data.workshops, workshopId, "Workshop");
  const team = findActiveById(data.teams, teamId, "Team");
  assertApi(sameId(team.workshopId, workshop.id), 400, "VALIDATION_ERROR", "teamId must belong to workshopId");
  const process = input.processId ? findActiveById(data.processes, input.processId, "Process") : null;
  if (["piece", "rework"].includes(workType)) {
    assertApi(process, 400, "VALIDATION_ERROR", "processId is required for piece and rework records");
  }
  if (process) {
    assertApi(process.workshopIds.includes(workshop.id), 400, "VALIDATION_ERROR", "processId is not enabled for the selected workshop");
  }

  const record = {
    workerId: worker.id,
    workshopId: workshop.id,
    teamId: team.id,
    processId: process?.id || null,
    workType,
    workDate,
    shift,
    completedQty: 0,
    qualifiedQty: 0,
    unqualifiedQty: 0,
    workHours: 0,
    overtimeType: null,
    downtimeStart: null,
    downtimeEnd: null,
    downtimeReason: "",
    trainingStart: null,
    trainingEnd: null,
    trainingContent: "",
    trainingDepartment: "",
    reworkReason: "",
    isBackfilled: isBackfilled(workDate),
    backfillReason: normalizeOptionalText(input.backfillReason, 300),
    backfillLevel: backfillLevel(data, workDate),
    remark: normalizeOptionalText(input.remark, 300)
  };

  if (record.isBackfilled) {
    assertApi(record.backfillReason, 400, "VALIDATION_ERROR", "backfillReason is required for backfilled records");
  }

  if (workType === "piece") {
    record.completedQty = integerQty(input.completedQty, "completedQty");
    record.qualifiedQty = integerQty(input.qualifiedQty, "qualifiedQty");
    assertApi(record.qualifiedQty <= record.completedQty, 400, "VALIDATION_ERROR", "qualifiedQty cannot exceed completedQty");
    record.unqualifiedQty = record.completedQty - record.qualifiedQty;
  }

  if (workType === "rework") {
    record.completedQty = integerQty(input.completedQty, "completedQty");
    record.qualifiedQty = input.qualifiedQty === undefined ? record.completedQty : integerQty(input.qualifiedQty, "qualifiedQty");
    assertApi(record.qualifiedQty <= record.completedQty, 400, "VALIDATION_ERROR", "qualifiedQty cannot exceed completedQty");
    record.unqualifiedQty = record.completedQty - record.qualifiedQty;
    record.reworkReason = normalizeText(input.reworkReason, "reworkReason", 300);
  }

  if (workType === "hourly" || workType === "overtime") {
    record.workHours = halfHour(input.workHours, "workHours");
    if (workType === "overtime") {
      record.overtimeType = normalizeEnum(input.overtimeType, "overtimeType", ["weekday", "weekend", "holiday"]);
    }
  }

  if (workType === "downtime") {
    record.downtimeStart = normalizeDateTime(input.downtimeStart, "downtimeStart");
    record.downtimeEnd = normalizeDateTime(input.downtimeEnd, "downtimeEnd");
    assertApi(nowMs(record.downtimeEnd) > nowMs(record.downtimeStart), 400, "VALIDATION_ERROR", "downtimeEnd must be later than downtimeStart");
    record.workHours = roundHours((nowMs(record.downtimeEnd) - nowMs(record.downtimeStart)) / 3600000);
    record.downtimeReason = normalizeEnum(input.downtimeReason, "downtimeReason", ["company", "personal", "equipment", "material", "power", "other"]);
  }

  if (workType === "training") {
    record.trainingStart = normalizeDateTime(input.trainingStart, "trainingStart");
    record.trainingEnd = normalizeDateTime(input.trainingEnd, "trainingEnd");
    assertApi(nowMs(record.trainingEnd) > nowMs(record.trainingStart), 400, "VALIDATION_ERROR", "trainingEnd must be later than trainingStart");
    record.workHours = roundHours((nowMs(record.trainingEnd) - nowMs(record.trainingStart)) / 3600000);
    record.trainingContent = normalizeText(input.trainingContent, "trainingContent", 300);
    record.trainingDepartment = normalizeOptionalText(input.trainingDepartment, 100);
  }

  const priceSnapshot = resolvePriceSnapshot(worker, process, data);
  const wage = calculateWage(record, priceSnapshot, data);
  return {
    ...record,
    priceSnapshot,
    wageRuleSnapshot: wage.ruleSnapshot,
    calculatedWage: wage.amount,
    submittedByRole: firstRole(user)
  };
};

const calculateWage = (record, priceSnapshot, data) => {
  if (record.workType === "piece") {
    return {
      amount: roundMoney(record.qualifiedQty * priceSnapshot.unitPrice),
      ruleSnapshot: {
        basis: "qualified_qty",
        unitPrice: priceSnapshot.unitPrice,
        unqualifiedDeductionApplied: false
      }
    };
  }
  if (record.workType === "rework") {
    const rate = numberSetting(data, "wage.reworkRate", 1);
    return {
      amount: roundMoney(record.qualifiedQty * priceSnapshot.unitPrice * rate),
      ruleSnapshot: { basis: "rework_qualified_qty", unitPrice: priceSnapshot.unitPrice, rate }
    };
  }
  if (record.workType === "hourly") {
    return {
      amount: roundMoney(record.workHours * priceSnapshot.hourlyRate),
      ruleSnapshot: { basis: "work_hours", hourlyRate: priceSnapshot.hourlyRate, rate: 1 }
    };
  }
  if (record.workType === "overtime") {
    const multiplier = numberSetting(data, `wage.overtime.${record.overtimeType}`, 1);
    return {
      amount: roundMoney(record.workHours * priceSnapshot.hourlyRate * multiplier),
      ruleSnapshot: { basis: "overtime_hours", hourlyRate: priceSnapshot.hourlyRate, overtimeType: record.overtimeType, multiplier }
    };
  }
  if (record.workType === "downtime") {
    const rate = record.downtimeReason === "personal" ? numberSetting(data, "wage.downtime.personalRate", 0) : numberSetting(data, "wage.downtime.companyRate", 0.8);
    return {
      amount: roundMoney(record.workHours * priceSnapshot.hourlyRate * rate),
      ruleSnapshot: { basis: "downtime_hours", hourlyRate: priceSnapshot.hourlyRate, downtimeReason: record.downtimeReason, rate }
    };
  }
  if (record.workType === "training") {
    const rate = numberSetting(data, "wage.trainingRate", 1);
    return {
      amount: roundMoney(record.workHours * priceSnapshot.hourlyRate * rate),
      ruleSnapshot: { basis: "training_hours", hourlyRate: priceSnapshot.hourlyRate, rate }
    };
  }
  throw new ApiError(400, "VALIDATION_ERROR", "Unsupported workType");
};

const approveRecord = (data, user, record, level, input) => {
  const approve = parseApprovalAction(input.action);
  const before = deepClone(record);
  const opinion = approve
    ? normalizeOptionalText(input.opinion, 300)
    : normalizeText(input.opinion, "opinion", 300);
  const toStatus = approve
    ? level === "team_leader"
      ? WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW
      : WORK_RECORD_STATUS.EFFECTIVE
    : level === "team_leader"
      ? WORK_RECORD_STATUS.TEAM_REJECTED
      : WORK_RECORD_STATUS.WORKSHOP_REJECTED;
  record.status = toStatus;
  record.updatedBy = user.id;
  record.updatedAt = nowIso();
  const approval = addApprovalRecord(data, user, record, level, approve ? "approved" : "rejected", opinion, before.status, toStatus);
  addAuditLog(data, user, "approval_records", approve ? "approve" : "reject", "work_record", record.id, before, { record, approval });
  return deepClone(record);
};

const finishDeleteWorkshopStep = (data, user, record, request, approve, opinion) => {
  const before = deepClone({ record, request });
  const now = nowIso();
  request.approvals.push({
    level: "workshop_manager",
    approverId: user.id,
    action: approve ? "approved" : "rejected",
    opinion: approve ? normalizeOptionalText(opinion, 300) : normalizeText(opinion, "opinion", 300),
    approvedAt: now,
    fromStatus: request.status,
    toStatus: approve ? "pending_admin_review" : "rejected"
  });
  request.status = approve ? "pending_admin_review" : "rejected";
  request.updatedBy = user.id;
  request.updatedAt = now;
  if (!approve) {
    record.status = WORK_RECORD_STATUS.EFFECTIVE;
    record.updatedBy = user.id;
    record.updatedAt = now;
  }
  addAuditLog(data, user, "change_requests", approve ? "approve_delete_workshop" : "reject_delete_workshop", "change_request", request.id, before, { record, request });
  return deepClone(request);
};

const finishChangeRequest = (data, user, record, request, approve, level, opinion) => {
  const before = deepClone({ record, request });
  const now = nowIso();
  request.approvals.push({
    level,
    approverId: user.id,
    action: approve ? "approved" : "rejected",
    opinion: approve ? normalizeOptionalText(opinion, 300) : normalizeText(opinion, "opinion", 300),
    approvedAt: now,
    fromStatus: request.status,
    toStatus: approve ? "approved" : "rejected"
  });
  request.status = approve ? "approved" : "rejected";
  request.updatedBy = user.id;
  request.updatedAt = now;
  if (!approve) {
    record.status = WORK_RECORD_STATUS.EFFECTIVE;
  } else if (request.requestType === "change") {
    Object.assign(record, deepClone(request.afterData), {
      status: WORK_RECORD_STATUS.EFFECTIVE,
      version: record.version + 1
    });
  } else if (request.requestType === "delete") {
    record.status = WORK_RECORD_STATUS.VOIDED;
    record.voidedAt = now;
    record.voidReason = request.reason;
  }
  record.updatedBy = user.id;
  record.updatedAt = now;
  addAuditLog(data, user, "change_requests", approve ? `approve_${request.requestType}` : `reject_${request.requestType}`, "change_request", request.id, before, { record, request });
  return deepClone(request);
};

const addApprovalRecord = (data, user, record, approvalLevel, action, opinion, fromStatus, toStatus) => {
  const approval = {
    id: newId("ap-"),
    workRecordId: record.id,
    approvalLevel,
    approverId: user.id,
    action,
    opinion,
    approvedAt: nowIso(),
    fromStatus,
    toStatus
  };
  data.approvalRecords.push(approval);
  record.approvalRecords.push(approval.id);
  return approval;
};

export const addAuditLog = (data, user, module, action, targetType, targetId, beforeData, afterData) => {
  data.auditLogs.push({
    id: newId("log-"),
    userId: user.id,
    username: user.username,
    module,
    action,
    targetType,
    targetId,
    beforeData: beforeData === null ? null : deepClone(beforeData),
    afterData: afterData === null ? null : deepClone(afterData),
    result: "success",
    ipAddress: "",
    createdAt: nowIso()
  });
};

const resolvePriceSnapshot = (worker, process, data) => {
  return {
    unitPrice: process?.pieceUnitPrice ?? worker.pieceUnitPrice ?? numberSetting(data, "wage.defaultPieceUnitPrice", 0),
    hourlyRate: worker.hourlyRate ?? numberSetting(data, "wage.defaultHourlyRate", 0),
    source: process ? "process" : "worker"
  };
};

const numberSetting = (data, key, fallback) => {
  const setting = data.systemSettings.find((item) => item.key === key && activeOnly(item));
  if (!setting) return fallback;
  const number = Number(setting.value);
  return Number.isFinite(number) ? number : fallback;
};

const backfillLevel = (data, workDate) => {
  const normalDays = numberSetting(data, "backfill.normalDays", 3);
  const age = daysBetween(workDate, todayDate());
  return age > normalDays ? "overdue" : age > 0 ? "normal" : "current";
};

const isBackfilled = (workDate) => daysBetween(workDate, todayDate()) > 0;

const todayDate = () => new Date().toISOString().slice(0, 10);

const daysBetween = (date, today) => {
  const left = Date.parse(`${date}T00:00:00.000Z`);
  const right = Date.parse(`${today}T00:00:00.000Z`);
  return Math.floor((right - left) / 86400000);
};

const filterRecord = (record, query) => {
  if (query.status && record.status !== query.status) return false;
  if (query.workType && record.workType !== query.workType) return false;
  if (query.workerId && record.workerId !== query.workerId) return false;
  if (query.workshopId && record.workshopId !== query.workshopId) return false;
  if (query.teamId && record.teamId !== query.teamId) return false;
  if (query.processId && record.processId !== query.processId) return false;
  if (query.dateFrom && record.workDate < query.dateFrom) return false;
  if (query.dateTo && record.workDate > query.dateTo) return false;
  return true;
};

const paginate = (items, query) => {
  const limit = Math.min(Math.max(Number(query.limit) || 50, 1), 200);
  const offset = Math.max(Number(query.offset) || 0, 0);
  return {
    items: items.slice(offset, offset + limit),
    meta: {
      total: items.length,
      limit,
      offset,
      hasMore: offset + limit < items.length
    }
  };
};

const getActiveRecord = (data, id) => {
  const record = data.workRecords.find((item) => item.id === id && activeOnly(item));
  assertApi(record, 404, "NOT_FOUND", "Work record not found");
  return record;
};

const getActiveChangeRequest = (data, id) => {
  const request = data.changeRequests.find((item) => item.id === id && activeOnly(item));
  assertApi(request, 404, "NOT_FOUND", "Change request not found");
  return request;
};

const findActiveById = (items, id, label) => {
  const item = items.find((candidate) => sameId(candidate.id, id) && activeOnly(candidate) && candidate.status !== "disabled");
  assertApi(item, 400, "VALIDATION_ERROR", `${label} does not exist or is disabled`);
  return item;
};

const parseApprovalAction = (action = "approve") => {
  const normalized = String(action || "approve").trim().toLowerCase();
  if (["approve", "approved", "pass"].includes(normalized)) return true;
  if (["reject", "rejected"].includes(normalized)) return false;
  throw new ApiError(400, "VALIDATION_ERROR", "action must be approve or reject");
};

const normalizeEnum = (value, field, allowed) => {
  const text = normalizeText(value, field, 50);
  assertApi(allowed.includes(text), 400, "VALIDATION_ERROR", `${field} must be one of: ${allowed.join(", ")}`);
  return text;
};

const normalizeDate = (value, field) => {
  const text = normalizeText(value, field, 20);
  assertApi(/^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(`${text}T00:00:00.000Z`)), 400, "VALIDATION_ERROR", `${field} must be YYYY-MM-DD`);
  return text;
};

const normalizeDateTime = (value, field) => {
  const text = normalizeText(value, field, 40);
  assertApi(!Number.isNaN(Date.parse(text)), 400, "VALIDATION_ERROR", `${field} must be a valid datetime`);
  return new Date(text).toISOString();
};

const integerQty = (value, field) => {
  const number = ensurePositiveNumber(value, field, true);
  assertApi(Number.isInteger(number) && number > 0, 400, "VALIDATION_ERROR", `${field} must be a positive integer`);
  return number;
};

const halfHour = (value, field) => {
  const number = ensurePositiveNumber(value, field, true);
  assertApi(number > 0, 400, "VALIDATION_ERROR", `${field} must be greater than 0`);
  assertApi(Number.isInteger(number * 2), 400, "VALIDATION_ERROR", `${field} must use 0.5 hour increments`);
  return number;
};

const nowMs = (value) => Date.parse(value);

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const roundHours = (value) => Math.round(value * 100) / 100;

const sum = (records, field) => records.reduce((total, record) => total + (Number(record[field]) || 0), 0);

const groupSummary = (records, field) => {
  const groups = new Map();
  for (const record of records) {
    const key = record[field] || "none";
    const current = groups.get(key) || {
      key,
      recordCount: 0,
      completedQty: 0,
      qualifiedQty: 0,
      unqualifiedQty: 0,
      workHours: 0,
      calculatedWage: 0
    };
    current.recordCount += 1;
    current.completedQty += record.completedQty || 0;
    current.qualifiedQty += record.qualifiedQty || 0;
    current.unqualifiedQty += record.unqualifiedQty || 0;
    current.workHours += record.workHours || 0;
    current.calculatedWage = roundMoney(current.calculatedWage + (record.calculatedWage || 0));
    groups.set(key, current);
  }
  return [...groups.values()];
};

const parseMobileQrPayload = (input = {}) => {
  const rawValue = input.code || input.qrCode || input.text || input.raw || "";
  const errors = [];
  let raw = "";
  try {
    raw = normalizeText(rawValue, "code", 500);
  } catch (error) {
    return {
      raw: "",
      fields: {},
      errors: [fieldError(error.code || "VALIDATION_ERROR", "code", error.message)]
    };
  }

  const pairs = {};
  const assign = (key, value) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      pairs[String(key).trim().toUpperCase()] = String(value).trim();
    }
  };

  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const json = JSON.parse(trimmed);
      for (const [key, value] of Object.entries(json)) {
        assign(key, value);
      }
    } catch {
      errors.push(fieldError("QR_INVALID_JSON", "code", "QR code JSON payload is invalid"));
    }
  }

  trimmed
    .split(/[;,\n|&]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      const match = part.match(/^([^=:]+)[=:](.+)$/);
      if (match) {
        assign(match[1], match[2]);
      }
    });

  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return {
    raw,
    fields: {
      workerToken:
        input.workerCode ||
        input.workerId ||
        pairs.WORKER ||
        pairs.WORKER_CODE ||
        pairs.WORKERCODE ||
        pairs.WORKER_ID ||
        pairs.WORKERID ||
        pairs.WRK ||
        firstMatch(compact, /(?:WORKER|WRK)([A-Z0-9]+)/) ||
        firstMatch(compact, /(\d{7,})/),
      processToken:
        input.processCode ||
        input.processId ||
        pairs.PROCESS ||
        pairs.PROCESS_CODE ||
        pairs.PROCESSCODE ||
        pairs.PROCESS_ID ||
        pairs.PROCESSID ||
        pairs.PROC ||
        firstMatch(compact, /(?:PROCESS|PROC)([A-Z0-9]+)/),
      shift: input.shift || pairs.SHIFT || pairs.SHIFT_NAME || pairs.SHIFTNAME || "",
      workDate: input.workDate || pairs.DATE || pairs.WORK_DATE || pairs.WORKDATE || "",
      expiresAt: input.expiresAt || pairs.EXPIRES_AT || pairs.EXPIRESAT || pairs.EXP || ""
    },
    errors
  };
};

const resolveQrWorker = (data, token = "", errors) => {
  if (!normalizeLookupToken(token)) {
    errors.push(fieldError("WORKER_CODE_REQUIRED", "workerCode", "QR code must include worker code"));
    return null;
  }
  const worker = findWorkerByToken(data, token, { includeDisabled: true });
  if (!worker) {
    errors.push(fieldError("WORKER_NOT_FOUND", "workerCode", "Worker does not exist"));
    return null;
  }
  if (worker.status !== "active") {
    errors.push(fieldError("WORKER_DISABLED", "workerCode", "Worker is disabled or resigned"));
    return null;
  }
  return worker;
};

const resolveQrProcess = (data, token = "", worker, errors) => {
  if (!normalizeLookupToken(token)) {
    errors.push(fieldError("PROCESS_CODE_REQUIRED", "processCode", "QR code must include process code"));
    return null;
  }
  const process = findProcessByToken(data, token, { includeInactive: true });
  if (!process) {
    errors.push(fieldError("PROCESS_NOT_FOUND", "processCode", "Process does not exist"));
    return null;
  }
  if (process.status !== "active") {
    errors.push(fieldError("PROCESS_INACTIVE", "processCode", "Process is inactive"));
    return null;
  }
  if (worker && !process.workshopIds.includes(worker.workshopId)) {
    errors.push(fieldError("PROCESS_SCOPE_CONFLICT", "processCode", "Process is not enabled for worker workshop"));
    return null;
  }
  return process;
};

const parseQrWorkDate = (workDate, errors) => {
  if (!workDate) return todayDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(workDate)) || Number.isNaN(Date.parse(`${workDate}T00:00:00.000Z`))) {
    errors.push(fieldError("WORK_DATE_INVALID", "workDate", "workDate must be YYYY-MM-DD"));
    return todayDate();
  }
  return String(workDate);
};

const isExpired = (value) => {
  const expiresAt = Date.parse(value);
  return Number.isNaN(expiresAt) || expiresAt < Date.now();
};

const fieldError = (code, field, message) => ({ code, field, message });

const syncOneOfflineRecord = (data, user, item = {}, context) => {
  const clientRecordId = normalizeOptionalText(item.clientRecordId || item.clientId || item.localId || item.id, 100);
  if (!clientRecordId) {
    return syncFailure("", "CLIENT_RECORD_ID_REQUIRED", "clientRecordId is required", context.index);
  }
  try {
    const existing = data.workRecords.find((record) => activeOnly(record) && record.clientRecordId === clientRecordId);
    if (existing) {
      assertCanSeeRecord(user, existing);
      const normalized = normalizeRecordInput(data, { ...item, workerId: existing.workerId }, user);
      const worker = findActiveById(data.workers, normalized.workerId, "Worker");
      assertCanSubmitForWorker(user, worker);
      const differences = diffRecords(normalized, existing);
      if (differences.length === 0) {
        return syncSuccess(clientRecordId, "duplicate", existing);
      }
      if (canOfflineOverwrite(existing)) {
        const before = deepClone(existing);
        applyNormalizedRecord(existing, normalized, user, {
          clientRecordId,
          syncedAt: context.syncedAt,
          action: "updated"
        });
        addAuditLog(data, user, "work_records", "mobile_sync_update", "work_record", existing.id, before, existing);
        return syncSuccess(clientRecordId, "updated", existing);
      }
      return buildSyncConflictResult(data, clientRecordId, item, existing, normalized, "locked");
    }

    const serverRecord = findServerRecordForSync(data, item);
    if (serverRecord) {
      assertCanSeeRecord(user, serverRecord);
      const expectedVersion = Number(item.serverVersion || item.version || item.localVersion || 0);
      if (expectedVersion && Number(serverRecord.version || 1) !== expectedVersion) {
        return buildSyncConflictResult(data, clientRecordId, item, serverRecord, null, "version");
      }
      const normalized = normalizeRecordInput(data, { ...item, workerId: serverRecord.workerId }, user);
      const worker = findActiveById(data.workers, normalized.workerId, "Worker");
      assertCanSubmitForWorker(user, worker);
      const differences = diffRecords(normalized, serverRecord);
      if (differences.length === 0) {
        return syncSuccess(clientRecordId, "duplicate", serverRecord);
      }
      if (canOfflineOverwrite(serverRecord)) {
        const before = deepClone(serverRecord);
        applyNormalizedRecord(serverRecord, normalized, user, {
          clientRecordId,
          syncedAt: context.syncedAt,
          action: "updated"
        });
        addAuditLog(data, user, "work_records", "mobile_sync_update", "work_record", serverRecord.id, before, serverRecord);
        return syncSuccess(clientRecordId, "updated", serverRecord);
      }
      return buildSyncConflictResult(data, clientRecordId, item, serverRecord, normalized, "locked");
    }

    const normalized = normalizeRecordInput(data, item, user);
    const worker = findActiveById(data.workers, normalized.workerId, "Worker");
    assertCanSubmitForWorker(user, worker);
    const now = context.syncedAt;
    const record = {
      id: newId("wr-"),
      recordNo: nextRecordNo(data),
      ...normalized,
      unitPriceSnapshot: normalized.priceSnapshot.unitPrice,
      hourlyRateSnapshot: normalized.priceSnapshot.hourlyRate,
      wageRuleSnapshot: normalized.wageRuleSnapshot,
      calculatedWage: normalized.calculatedWage,
      submitterId: user.id,
      submittedAt: now,
      status: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
      approvalRecords: [],
      version: 1,
      createdBy: user.id,
      updatedBy: user.id,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      clientRecordId,
      mobileBatchId: context.batchId,
      mobileSyncedAt: now,
      syncSource: "mobile"
    };
    delete record.priceSnapshot;
    data.workRecords.push(record);
    addAuditLog(data, user, "work_records", "mobile_sync_create", "work_record", record.id, null, record);
    return syncSuccess(clientRecordId, "created", record);
  } catch (error) {
    return syncFailure(clientRecordId, error.code || "SYNC_FAILED", error.message || "Sync failed", context.index, error.details);
  }
};

const findServerRecordForSync = (data, item) => {
  const id = item.serverRecordId || item.workRecordId || "";
  if (!id) return null;
  return data.workRecords.find((record) => sameId(record.id, id) && activeOnly(record)) || null;
};

const canOfflineOverwrite = (record) => isEditableWorkRecordStatus(record.status);

const applyNormalizedRecord = (record, normalized, user, metadata) => {
  Object.assign(record, normalized, {
    unitPriceSnapshot: normalized.priceSnapshot.unitPrice,
    hourlyRateSnapshot: normalized.priceSnapshot.hourlyRate,
    wageRuleSnapshot: normalized.wageRuleSnapshot,
    calculatedWage: normalized.calculatedWage,
    status: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
    version: Number(record.version || 1) + 1,
    updatedBy: user.id,
    updatedAt: metadata.syncedAt,
    clientRecordId: metadata.clientRecordId,
    mobileSyncedAt: metadata.syncedAt,
    syncSource: "mobile"
  });
  delete record.priceSnapshot;
};

const syncSuccess = (clientRecordId, action, record) => ({
  clientRecordId,
  status: "success",
  action,
  code: action === "updated" ? "UPDATED_PENDING_RECORD" : action === "duplicate" ? "IDEMPOTENT_REPLAY" : "CREATED_PENDING_RECORD",
  serverRecord: deepClone(record),
  allowedActions: ["open_record"]
});

const syncFailure = (clientRecordId, code, message, index, details = undefined) => ({
  clientRecordId,
  index,
  status: "failed",
  code,
  message,
  details
});

const summarizeSyncResults = (batchId, receivedCount, results, syncedAt) => {
  const summary = {
    receivedCount,
    successCount: results.filter((item) => item.status === "success").length,
    createdCount: results.filter((item) => item.action === "created").length,
    updatedCount: results.filter((item) => item.action === "updated").length,
    duplicateCount: results.filter((item) => item.action === "duplicate").length,
    conflictCount: results.filter((item) => item.status === "conflict").length,
    failureCount: results.filter((item) => item.status === "failed").length
  };
  return {
    batchId,
    status: summary.failureCount || summary.conflictCount ? (summary.successCount ? "partial_success" : "failed") : "success",
    syncedAt,
    summary,
    results
  };
};

const parseQrPayload = (rawValue) => {
  const raw = normalizeText(rawValue, "code", 500);
  const pairs = {};
  raw
    .split(/[;,\n|]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      const match = part.match(/^([^=:]+)[=:](.+)$/);
      if (match) {
        pairs[match[1].trim().toUpperCase()] = match[2].trim();
      }
    });
  const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return {
    raw,
    worker: pairs.WORKER || pairs.WORKER_CODE || pairs.WORKERID || pairs.WRK || firstMatch(compact, /(?:WORKER|WRK)([A-Z0-9]+)/) || firstMatch(compact, /(\d{7,})/),
    process: pairs.PROCESS || pairs.PROCESS_CODE || pairs.PROCESSID || pairs.PROC || firstMatch(compact, /(?:PROCESS|PROC)([A-Z0-9]+)/),
    shift: pairs.SHIFT || pairs.SHIFT_NAME || "",
    workDate: pairs.DATE || pairs.WORK_DATE || ""
  };
};

const firstMatch = (text, pattern) => {
  const match = text.match(pattern);
  return match ? match[1] : "";
};

const findWorkerByToken = (data, token = "", options = {}) => {
  const normalized = normalizeLookupToken(token);
  if (!normalized) return null;
  return data.workers.find((worker) =>
    activeOnly(worker) &&
    (options.includeDisabled || worker.status !== "disabled") &&
    [worker.id, worker.code].some((value) => normalizeLookupToken(value) === normalized)
  );
};

const findProcessByToken = (data, token = "", options = {}) => {
  const normalized = normalizeLookupToken(token);
  if (!normalized) return null;
  return data.processes.find((process) =>
    activeOnly(process) &&
    (options.includeInactive || process.status === "active") &&
    [process.id, process.code, process.name].some((value) => normalizeLookupToken(value) === normalized)
  );
};

const normalizeLookupToken = (value) => String(value || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

const pickDisplay = (source, fields) => {
  const output = {};
  for (const field of fields) {
    output[field] = source[field];
  }
  return output;
};

const isPotentialDuplicate = (record, normalized) =>
  sameId(record.workerId, normalized.workerId) &&
  sameId(record.processId, normalized.processId) &&
  record.workDate === normalized.workDate &&
  record.shift === normalized.shift &&
  ![WORK_RECORD_STATUS.VOIDED, WORK_RECORD_STATUS.TEAM_REJECTED, WORK_RECORD_STATUS.WORKSHOP_REJECTED].includes(normalizeWorkRecordStatus(record.status));

const buildSyncConflictResult = (data, clientRecordId, item, serverRecord, normalized = null, type = "version") => {
  const localRecord = normalized || normalizeConflictLocalRecord(data, item);
  const differenceFields = diffRecords(localRecord, serverRecord);
  return {
    clientRecordId,
    status: "conflict",
    action: type === "duplicate" ? "duplicate" : "conflict",
    code: syncConflictCode(type),
    message: syncConflictMessage(type),
    localRecord: deepClone(localRecord),
    serverRecord: deepClone(serverRecord),
    differenceFields,
    differences: differenceFields,
    allowedActions: conflictAllowedActions(type, serverRecord)
  };
};

const syncConflictCode = (type) => {
  if (type === "duplicate") return "DUPLICATE_WORK_RECORD";
  if (type === "locked") return "SERVER_RECORD_LOCKED";
  return "VERSION_CONFLICT";
};

const syncConflictMessage = (type) => {
  if (type === "duplicate") return "Server already has a record for the same worker/date/shift/process";
  if (type === "locked") return "Server record has been reviewed or is effective and cannot be overwritten automatically";
  return "Server record version has changed";
};

const conflictAllowedActions = (type, serverRecord) => {
  const actions = ["keep_server", "create_change_request"];
  if (type === "duplicate") {
    actions.unshift("allow_duplicate");
  }
  if (canOfflineOverwrite(serverRecord)) {
    actions.unshift("overwrite_pending");
  }
  return actions;
};

const normalizeConflictLocalRecord = (data, item) => {
  try {
    return normalizeRecordInput(data, item, { roles: ["system_admin"] });
  } catch {
    return pickAllowed(item, ["workerId", "workType", "workDate", "shift", "workshopId", "teamId", "processId", "completedQty", "qualifiedQty", "workHours", "remark", "backfillReason"]);
  }
};

const diffRecords = (localRecord, serverRecord) => {
  const fields = ["workerId", "workshopId", "teamId", "processId", "workType", "workDate", "shift", "completedQty", "qualifiedQty", "workHours", "remark", "backfillReason"];
  return fields
    .filter((field) => String(localRecord?.[field] ?? "") !== String(serverRecord?.[field] ?? ""))
    .map((field) => ({
      field,
      local: localRecord?.[field] ?? "",
      server: serverRecord?.[field] ?? ""
    }));
};

const nextRecordNo = (data) => `WR${String(data.workRecords.length + 1).padStart(8, "0")}`;

const nextChangeRequestNo = (data) => `CR${String(data.changeRequests.length + 1).padStart(8, "0")}`;

const pickAllowed = (source = {}, fields) => {
  const output = {};
  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(source, field)) {
      output[field] = source[field];
    }
  }
  return output;
};

const pickRecordFields = (record) => pickAllowed(record, ["workerId", ...EDITABLE_FIELDS]);

const toChangeAfterData = (record) => {
  const output = {
    ...pickRecordFields(record),
    isBackfilled: record.isBackfilled,
    backfillLevel: record.backfillLevel,
    unqualifiedQty: record.unqualifiedQty,
    unitPriceSnapshot: record.priceSnapshot.unitPrice,
    hourlyRateSnapshot: record.priceSnapshot.hourlyRate,
    wageRuleSnapshot: record.wageRuleSnapshot,
    calculatedWage: record.calculatedWage
  };
  return output;
};

const firstRole = (user) => user.roles[0] || "";
