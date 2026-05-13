import { ApiError, assertApi, activeOnly } from "./utils.js";

const ROLE_PERMISSIONS = {
  system_admin: ["*"],
  factory_director: ["work-record:read", "audit:read", "summary:read"],
  workshop_manager: [
    "work-record:read",
    "work-record:approve-workshop",
    "work-record:request-delete",
    "work-record:approve-delete-workshop",
    "work-record:approve-change",
    "work-record:undo-workshop",
    "audit:read",
    "summary:read"
  ],
  team_leader: [
    "work-record:create-team",
    "work-record:read",
    "work-record:update-pending-team",
    "work-record:delete-pending-team",
    "work-record:approve-team",
    "work-record:request-change",
    "audit:read",
    "summary:read"
  ],
  worker: [
    "work-record:create-self",
    "work-record:read-self",
    "work-record:update-pending-self",
    "work-record:delete-pending-self"
  ],
  statistician: ["work-record:read", "audit:read", "summary:read"]
};

export const getCurrentUser = (data, req) => {
  const userId = req.headers["x-user-id"] || req.headers["x-actor-id"] || "usr-admin";
  const user = data.users.find((item) => item.id === userId && item.status === "active");
  assertApi(user, 401, "UNAUTHENTICATED", "Valid x-user-id header is required");
  return user;
};

export const hasRole = (user, role) => user.roles.includes(role);

export const isAdmin = (user) => hasRole(user, "system_admin");

export const hasPermission = (user, permission) =>
  user.roles.some((role) => {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes("*") || permissions.includes(permission);
  });

export const requirePermission = (user, permission) => {
  if (!hasPermission(user, permission)) {
    throw new ApiError(403, "FORBIDDEN", `Permission ${permission} is required`);
  }
};

export const canSeeRecord = (user, record) => {
  if (isAdmin(user) || hasRole(user, "factory_director")) return true;
  if (hasRole(user, "workshop_manager") || hasRole(user, "statistician")) {
    return user.workshopId === record.workshopId;
  }
  if (hasRole(user, "team_leader")) {
    return user.teamId === record.teamId;
  }
  if (hasRole(user, "worker")) {
    return user.workerId === record.workerId;
  }
  return false;
};

export const assertCanSeeRecord = (user, record) => {
  assertApi(record && activeOnly(record), 404, "NOT_FOUND", "Work record not found");
  if (!canSeeRecord(user, record)) {
    throw new ApiError(403, "FORBIDDEN", "Record is outside current user's data scope");
  }
};

export const assertCanSubmitForWorker = (user, worker) => {
  if (isAdmin(user)) return;
  if (hasRole(user, "team_leader") && user.teamId === worker.teamId) return;
  if (hasRole(user, "worker") && user.workerId === worker.id) return;
  throw new ApiError(403, "FORBIDDEN", "User cannot submit work records for this worker");
};

export const assertCanModifyPendingRecord = (user, record) => {
  if (isAdmin(user)) return;
  if (hasRole(user, "team_leader") && user.teamId === record.teamId) return;
  if (hasRole(user, "worker") && user.workerId === record.workerId) return;
  throw new ApiError(403, "FORBIDDEN", "User cannot modify this pending work record");
};

export const assertCanApproveTeam = (user, record) => {
  if (isAdmin(user)) return;
  if (hasRole(user, "team_leader") && user.teamId === record.teamId) return;
  throw new ApiError(403, "FORBIDDEN", "Only the team leader for this team can perform first approval");
};

export const assertCanApproveWorkshop = (user, record) => {
  if (isAdmin(user)) return;
  if (hasRole(user, "workshop_manager") && user.workshopId === record.workshopId) return;
  throw new ApiError(403, "FORBIDDEN", "Only the workshop manager for this workshop can perform final approval");
};

export const assertCanAdminApproveDelete = (user) => {
  if (!isAdmin(user)) {
    throw new ApiError(403, "FORBIDDEN", "Only system admin can perform final delete approval");
  }
};
