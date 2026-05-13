import { assertApi } from "./utils.js";

export const WORK_RECORD_STATUS = Object.freeze({
  PENDING_TEAM_REVIEW: "pending_team_review",
  TEAM_REJECTED: "team_rejected",
  PENDING_WORKSHOP_REVIEW: "pending_workshop_review",
  WORKSHOP_REJECTED: "workshop_rejected",
  EFFECTIVE: "effective",
  CHANGE_PENDING: "change_pending",
  DELETE_PENDING: "delete_pending",
  VOIDED: "voided"
});

export const CANONICAL_WORK_RECORD_STATUSES = Object.freeze(Object.values(WORK_RECORD_STATUS));

export const LEGACY_WORK_RECORD_STATUS_ALIASES = Object.freeze({
  draft: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
  pending_team_approval: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
  team_pending: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
  pending_team: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
  pending_workshop_approval: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW,
  supervisor_pending: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW,
  workshop_pending: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW,
  approved: WORK_RECORD_STATUS.EFFECTIVE,
  completed: WORK_RECORD_STATUS.EFFECTIVE
});

export const WORK_RECORD_STATUS_MAPPING = Object.freeze([
  { legacy: "draft", canonical: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW },
  { legacy: "pending_team_approval", canonical: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW },
  { legacy: "team_pending", canonical: WORK_RECORD_STATUS.PENDING_TEAM_REVIEW },
  { legacy: "supervisor_pending", canonical: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW },
  { legacy: "pending_workshop_approval", canonical: WORK_RECORD_STATUS.PENDING_WORKSHOP_REVIEW },
  { legacy: "approved", canonical: WORK_RECORD_STATUS.EFFECTIVE }
]);

export const normalizeWorkRecordStatus = (value, fallback = WORK_RECORD_STATUS.PENDING_TEAM_REVIEW) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  const text = String(value).trim().toLowerCase();
  const canonical = LEGACY_WORK_RECORD_STATUS_ALIASES[text] || text;
  assertApi(
    CANONICAL_WORK_RECORD_STATUSES.includes(canonical),
    400,
    "INVALID_STATUS",
    `status must be one of: ${CANONICAL_WORK_RECORD_STATUSES.join(", ")}`,
    { allowed: CANONICAL_WORK_RECORD_STATUSES, aliases: LEGACY_WORK_RECORD_STATUS_ALIASES }
  );
  return canonical;
};

export const isEditableWorkRecordStatus = (status) =>
  [
    WORK_RECORD_STATUS.PENDING_TEAM_REVIEW,
    WORK_RECORD_STATUS.TEAM_REJECTED,
    WORK_RECORD_STATUS.WORKSHOP_REJECTED
  ].includes(normalizeWorkRecordStatus(status));
