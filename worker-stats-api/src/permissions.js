import { ApiError, sameId, toArray } from "./utils.js";

export const permissionMap = {
  "auth:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "workshops:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "workshops:write": ["system_admin"],
  "teams:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "teams:write": ["system_admin", "workshop_manager"],
  "workers:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "workers:write": ["system_admin", "workshop_manager", "team_leader"],
  "processes:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "processes:write": ["system_admin", "workshop_manager"],
  "settings:read": ["system_admin", "factory_director", "workshop_manager", "statistician"],
  "settings:write": ["system_admin"],
  "auditLogs:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "workRecords:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "workRecords:write": ["system_admin", "workshop_manager", "team_leader", "worker", "statistician"],
  "statistics:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "reports:read": ["system_admin", "factory_director", "workshop_manager", "team_leader", "worker", "statistician"],
  "reports:write": ["system_admin", "factory_director", "workshop_manager", "statistician"],
  "reports:review": ["system_admin", "factory_director"],
  "imports:write": ["system_admin", "workshop_manager", "team_leader", "statistician"],
  "migrations:write": ["system_admin", "statistician"],
  "backups:read": ["system_admin", "factory_director", "statistician"],
  "backups:write": ["system_admin"]
};

export const roleRank = {
  system_admin: 100,
  factory_director: 90,
  statistician: 60,
  workshop_manager: 70,
  team_leader: 50,
  worker: 10
};

export const hasRole = (user, role) => toArray(user?.roles).includes(role);

export const hasAnyRole = (user, roles) => toArray(user?.roles).some((role) => roles.includes(role));

export const requireAuth = (ctx) => {
  if (!ctx.currentUser) {
    throw new ApiError(401, "UNAUTHENTICATED", "Login is required");
  }
  return ctx.currentUser;
};

export const requirePermission = (ctx, permission) => {
  const user = requireAuth(ctx);
  const allowed = permissionMap[permission] || [];
  if (!hasAnyRole(user, allowed)) {
    throw new ApiError(403, "FORBIDDEN", `Permission ${permission} is required`);
  }
  return user;
};

export const getDataScope = (user) => {
  if (hasAnyRole(user, ["system_admin", "factory_director"])) {
    return "factory";
  }
  if (hasAnyRole(user, ["workshop_manager", "statistician"])) {
    return "workshop";
  }
  if (hasRole(user, "team_leader")) {
    return "team";
  }
  return "self";
};

export const assertWorkshopScope = (user, workshopId) => {
  const scope = getDataScope(user);
  if (scope === "factory") return;
  if (scope === "workshop" && sameId(user.workshopId, workshopId)) return;
  throw new ApiError(403, "DATA_SCOPE_DENIED", "Current user cannot access this workshop data");
};

export const assertTeamScope = (user, teamId, workshopId = null) => {
  const scope = getDataScope(user);
  if (scope === "factory") return;
  if (scope === "workshop" && (!workshopId || sameId(user.workshopId, workshopId))) return;
  if (scope === "team" && sameId(user.teamId, teamId)) return;
  throw new ApiError(403, "DATA_SCOPE_DENIED", "Current user cannot access this team data");
};

export const assertWorkerScope = (user, worker) => {
  const scope = getDataScope(user);
  if (scope === "factory") return;
  if (scope === "workshop" && sameId(user.workshopId, worker.workshopId)) return;
  if (scope === "team" && sameId(user.teamId, worker.teamId)) return;
  if (scope === "self" && sameId(user.workerId, worker.id)) return;
  throw new ApiError(403, "DATA_SCOPE_DENIED", "Current user cannot access this worker data");
};

export const filterByDataScope = (user, items, getScope) => {
  const scope = getDataScope(user);
  if (scope === "factory") return items;
  return items.filter((item) => {
    const itemScope = getScope(item);
    if (scope === "workshop") {
      return itemScope.workshopId && sameId(itemScope.workshopId, user.workshopId);
    }
    if (scope === "team") {
      return itemScope.teamId && sameId(itemScope.teamId, user.teamId);
    }
    if (scope === "self") {
      return itemScope.workerId && sameId(itemScope.workerId, user.workerId);
    }
    return false;
  });
};

export const assertStatisticianWorkshop = (user, workshopId) => {
  if (!hasRole(user, "statistician")) {
    return;
  }
  if (!sameId(user.workshopId, workshopId)) {
    throw new ApiError(403, "DATA_SCOPE_DENIED", "Statistician salary/data permissions are limited to their own workshop");
  }
};

export const isAdmin = (user) => hasRole(user, "system_admin");
