import { newId, nowIso, removeSensitiveUserFields } from "../utils.js";

export const writeAuditLog = (data, ctx, entry) => {
  const user = ctx?.currentUser || null;
  data.auditLogs.push({
    id: newId("log-"),
    userId: user?.id || null,
    username: user?.username || "anonymous",
    module: entry.module,
    action: entry.action,
    targetType: entry.targetType || null,
    targetId: entry.targetId || null,
    beforeData: entry.beforeData ?? null,
    afterData: sanitizeAuditData(entry.afterData ?? null),
    result: entry.result || "success",
    ipAddress: ctx?.req?.socket?.remoteAddress || "",
    createdAt: nowIso()
  });
};

const sanitizeAuditData = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value) && "passwordHash" in value) {
    return removeSensitiveUserFields(value);
  }
  return value;
};
