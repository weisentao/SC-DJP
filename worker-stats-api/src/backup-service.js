import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { addAuditLog, ensureCollections, getSetting, upsertSetting } from "./domain.js";
import { ApiError, assertApi, newId, nowIso } from "./utils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const defaultBackupRoot = path.join(rootDir, "backups");

export const getBackupConfig = (data) => {
  ensureCollections(data);
  return {
    localPath: getSetting(data, "backup.localPath", path.join(defaultBackupRoot, "local")),
    nasPath: getSetting(data, "backup.nasPath", path.join(defaultBackupRoot, "nas")),
    retentionMonths: Number(getSetting(data, "backup.retentionMonths", 6)),
    scheduleTime: getSetting(data, "backup.scheduleTime", "02:00"),
    enabled: Boolean(getSetting(data, "backup.enabled", true))
  };
};

export const updateBackupConfig = (data, body, user) => {
  const updates = {};
  if (body.localPath) updates.localPath = upsertSetting(data, "backup.localPath", String(body.localPath), "string", "Local backup path", user).value;
  if (body.nasPath) updates.nasPath = upsertSetting(data, "backup.nasPath", String(body.nasPath), "string", "NAS backup path", user).value;
  if (body.retentionMonths !== undefined) {
    const months = Number(body.retentionMonths);
    assertApi(Number.isInteger(months) && months >= 1 && months <= 36, 400, "VALIDATION_ERROR", "retentionMonths must be 1-36");
    updates.retentionMonths = upsertSetting(data, "backup.retentionMonths", months, "number", "Backup retention in months", user).value;
  }
  if (body.scheduleTime) updates.scheduleTime = upsertSetting(data, "backup.scheduleTime", String(body.scheduleTime), "string", "Automatic backup time", user).value;
  if (body.enabled !== undefined) updates.enabled = upsertSetting(data, "backup.enabled", Boolean(body.enabled), "boolean", "Automatic backup enabled", user).value;
  addAuditLog(data, user, "backups", "config_update", "systemSettings", "backup", updates);
  return getBackupConfig(data);
};

export const createBackup = (data, body, user) => {
  ensureCollections(data);
  const config = getBackupConfig(data);
  const backupType = body.backupType || body.type || "manual";
  const backupNo = `BAK-${new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14)}`;
  const payload = {
    backupNo,
    createdAt: nowIso(),
    createdBy: user.id,
    data
  };
  const content = JSON.stringify(payload, null, 2);
  const destinations = [
    { name: "local", directory: body.localPath || config.localPath },
    { name: "nas", directory: body.nasPath || config.nasPath }
  ];
  const files = [];
  const errors = [];
  for (const destination of destinations) {
    try {
      fs.mkdirSync(destination.directory, { recursive: true });
      const filePath = path.join(destination.directory, `${backupNo}.json`);
      fs.writeFileSync(filePath, content, "utf8");
      files.push({ target: destination.name, filePath, size: Buffer.byteLength(content) });
    } catch (error) {
      errors.push({ target: destination.name, reason: error.message });
    }
  }

  const status = errors.length === 0 ? "success" : files.length > 0 ? "partial_success" : "failed";
  const record = {
    id: newId("bak-"),
    backupNo,
    backupType,
    files,
    filePath: files[0]?.filePath || "",
    fileSize: files.reduce((sum, item) => sum + item.size, 0),
    status,
    message: errors.length ? `Backup completed with ${errors.length} failed destination(s)` : "Backup completed",
    errors,
    retentionMonths: config.retentionMonths,
    createdBy: user.id,
    createdAt: nowIso()
  };
  data.backupRecords.push(record);
  pruneExpiredBackups(data, config.retentionMonths);
  addAuditLog(data, user, "backups", backupType, "backupRecord", record.id, { status, files, errors });
  return record;
};

export const listBackups = (data) => {
  ensureCollections(data);
  return data.backupRecords.slice().sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)));
};

export const restoreBackup = (data, body, user) => {
  ensureCollections(data);
  assertApi(body.confirm === "RESTORE", 400, "RESTORE_CONFIRM_REQUIRED", "confirm must be RESTORE");
  const record = data.backupRecords.find((item) => item.id === body.backupId || item.backupNo === body.backupNo);
  assertApi(record, 404, "NOT_FOUND", "Backup record not found");
  const filePath = body.filePath || record.files?.[0]?.filePath || record.filePath;
  assertApi(filePath && fs.existsSync(filePath), 404, "BACKUP_FILE_NOT_FOUND", "Backup file not found");
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = JSON.parse(raw);
  assertApi(parsed.data && typeof parsed.data === "object", 400, "INVALID_BACKUP_FILE", "Backup file is invalid");
  const keepLogs = data.auditLogs;
  for (const key of Object.keys(data)) {
    delete data[key];
  }
  Object.assign(data, parsed.data);
  ensureCollections(data);
  data.auditLogs = Array.isArray(data.auditLogs) ? data.auditLogs : keepLogs;
  addAuditLog(data, user, "backups", "restore", "backupRecord", record.id, { filePath });
  return { restoredFrom: record.backupNo, filePath, restoredAt: nowIso() };
};

export const runAutomaticBackupIfDue = (data, user) => {
  const config = getBackupConfig(data);
  if (!config.enabled) {
    return { skipped: true, reason: "Automatic backup is disabled" };
  }
  return createBackup(data, { type: "automatic" }, user);
};

const pruneExpiredBackups = (data, retentionMonths) => {
  const cutoff = new Date();
  cutoff.setUTCMonth(cutoff.getUTCMonth() - retentionMonths);
  for (const record of data.backupRecords) {
    if (record.createdAt && new Date(record.createdAt) < cutoff && !record.deletedAt) {
      record.deletedAt = nowIso();
      record.status = "expired";
    }
  }
};
