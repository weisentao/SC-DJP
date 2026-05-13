import { ApiError, assertApi, createToken, newId, normalizeOptionalText, normalizeText, nowIso, removeSensitiveUserFields, sameId, sha256, timingSafeEqual } from "../utils.js";
import { writeAuditLog } from "./auditService.js";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

export const login = (data, ctx, body) => {
  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  const user = data.users.find((item) => item.username === username);
  if (!user || user.status !== "active" || !timingSafeEqual(user.passwordHash, sha256(password))) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "Username or password is incorrect");
  }

  const now = nowIso();
  const token = createToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  data.sessions.push({
    id: `sess-${token.slice(0, 16)}`,
    token,
    userId: user.id,
    createdAt: now,
    expiresAt,
    revokedAt: null
  });
  user.lastLoginAt = now;
  user.updatedAt = now;

  writeAuditLog(data, { ...ctx, currentUser: user }, {
    module: "auth",
    action: "login",
    targetType: "user",
    targetId: user.id,
    afterData: { username }
  });

  return {
    token,
    expiresAt,
    user: removeSensitiveUserFields(user)
  };
};

export const getRegisterOptions = (data) => ({
  roles: [
    { value: "factory_director", label: "生产厂长", scope: "factory" },
    { value: "statistician", label: "统计人员", scope: "workshop" },
    { value: "workshop_manager", label: "车间主管", scope: "workshop" },
    { value: "team_leader", label: "班组长", scope: "team" },
    { value: "worker", label: "一线工人", scope: "self" }
  ],
  workshops: data.workshops
    .filter((item) => !item.deletedAt && item.status === "active")
    .map((item) => ({ id: item.id, code: item.code, name: item.name })),
  teams: data.teams
    .filter((item) => !item.deletedAt && item.status === "active")
    .map((item) => ({ id: item.id, code: item.code, name: item.name, workshopId: item.workshopId })),
  workers: data.workers
    .filter((item) => !item.deletedAt && item.status === "active")
    .map((item) => ({ id: item.id, code: item.code, name: item.name, workshopId: item.workshopId, teamId: item.teamId }))
});

export const register = (data, ctx, body) => {
  const username = normalizeUsername(body.username);
  const password = String(body.password || "");
  assertApi(password.length >= 6, 400, "VALIDATION_ERROR", "密码至少需要 6 位");
  assertApi(!data.users.some((item) => item.username.toLowerCase() === username.toLowerCase()), 409, "USERNAME_EXISTS", "Username already exists");

  const role = normalizeRegisterRole(body.role);
  const displayName = normalizeText(body.displayName || body.name || username, "displayName", 80);
  const phone = normalizeOptionalText(body.phone, 30);
  const scope = resolveRegisterScope(data, role, body);
  const now = nowIso();
  const user = {
    id: newId("usr-"),
    username,
    passwordHash: sha256(password),
    displayName,
    phone,
    status: "active",
    roles: [role],
    workerId: scope.workerId,
    workshopId: scope.workshopId,
    teamId: scope.teamId,
    firstLoginRequired: false,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now
  };

  data.users.push(user);
  writeAuditLog(data, { ...ctx, currentUser: user }, {
    module: "auth",
    action: "register",
    targetType: "user",
    targetId: user.id,
    afterData: user
  });

  return login(data, ctx, { username, password });
};

export const recordFailedLogin = (data, ctx, body) => {
  const username = String(body.username || "").trim();
  const user = data.users.find((item) => item.username === username);
  writeAuditLog(data, ctx, {
    module: "auth",
    action: "login",
    targetType: "user",
    targetId: user?.id || null,
    result: "failure",
    afterData: { username }
  });
};

export const logout = (data, ctx, token) => {
  const session = data.sessions.find((item) => item.token === token && !item.revokedAt);
  if (session) {
    session.revokedAt = nowIso();
    writeAuditLog(data, ctx, {
      module: "auth",
      action: "logout",
      targetType: "session",
      targetId: session.id,
      afterData: { userId: session.userId }
    });
  }
};

export const getUserBySessionToken = (data, token) => {
  if (!token) {
    return null;
  }
  const session = data.sessions.find((item) => item.token === token && !item.revokedAt);
  if (!session) {
    return null;
  }
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    session.revokedAt = nowIso();
    return null;
  }
  return data.users.find((user) => user.id === session.userId && user.status === "active") || null;
};

const normalizeUsername = (value) => {
  const username = normalizeText(value, "username", 40);
  assertApi(/^[A-Za-z0-9_.-]+$/.test(username), 400, "VALIDATION_ERROR", "Username can only contain letters, numbers, dots, underscores, or hyphens");
  return username;
};

const normalizeRegisterRole = (value) => {
  const role = String(value || "").trim();
  const allowed = ["factory_director", "statistician", "workshop_manager", "team_leader", "worker"];
  assertApi(allowed.includes(role), 400, "VALIDATION_ERROR", "Invalid role for registration");
  return role;
};

const resolveRegisterScope = (data, role, body) => {
  if (role === "factory_director") {
    return { workerId: null, workshopId: null, teamId: null };
  }

  if (role === "worker") {
    const worker = findActive(data.workers, body.workerId, "Worker not found");
    return { workerId: worker.id, workshopId: worker.workshopId, teamId: worker.teamId };
  }

  if (role === "team_leader") {
    const team = findActive(data.teams, body.teamId, "Team not found");
    const workerId = body.workerId || team.leaderWorkerId || null;
    if (workerId) {
      const worker = findActive(data.workers, workerId, "Leader worker not found");
      assertApi(sameId(worker.teamId, team.id), 400, "VALIDATION_ERROR", "Leader worker must belong to the selected team");
      return { workerId: worker.id, workshopId: team.workshopId, teamId: team.id };
    }
    return { workerId: null, workshopId: team.workshopId, teamId: team.id };
  }

  const workshop = findActive(data.workshops, body.workshopId, "Workshop not found");
  return { workerId: null, workshopId: workshop.id, teamId: null };
};

const findActive = (items, id, message) => {
  const item = items.find((candidate) => sameId(candidate.id, id) && !candidate.deletedAt && candidate.status === "active");
  if (!item) {
    throw new ApiError(400, "VALIDATION_ERROR", message);
  }
  return item;
};
