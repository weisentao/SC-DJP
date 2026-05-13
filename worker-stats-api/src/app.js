import { fail, ok, parseBody, withCors } from "./http.js";
import { store } from "./store.js";
import { ensureCollections } from "./domain.js";
import { getBearerToken } from "./http.js";
import { requirePermission } from "./permissions.js";
import { buildRouter } from "./routes.js";
import { getUserBySessionToken } from "./services/authService.js";
import {
  getStatisticsDimension,
  getStatisticsDowntime,
  getStatisticsQuality,
  getStatisticsSummary,
  getStatisticsTrend
} from "./statistics-service.js";
import { createReport, exportReport, listReports, reviewReport } from "./report-service.js";
import { importRows, migrateHistory } from "./import-service.js";
import {
  createBackup,
  getBackupConfig,
  listBackups,
  restoreBackup,
  runAutomaticBackupIfDue,
  updateBackupConfig
} from "./backup-service.js";
import { registerWorkRecordRoutes } from "./work-record-routes.js";

export const createApp = (options = {}) => {
  const activeStore = options.store || store;
  const router = buildRouter(activeStore);

  router.get("/api/statistics/summary", async (ctx) => {
    const user = requirePermission(ctx, "statistics:read");
    ok(ctx.res, getStatisticsSummary(ctx.data, queryObject(ctx), user));
  });

  router.get("/api/statistics/dimensions/:dimension", async (ctx) => {
    const user = requirePermission(ctx, "statistics:read");
    ok(ctx.res, getStatisticsDimension(ctx.data, { ...queryObject(ctx), dimension: ctx.params.dimension }, user));
  });

  router.get("/api/statistics/trend", async (ctx) => {
    const user = requirePermission(ctx, "statistics:read");
    ok(ctx.res, getStatisticsTrend(ctx.data, queryObject(ctx), user));
  });

  router.get("/api/statistics/quality", async (ctx) => {
    const user = requirePermission(ctx, "statistics:read");
    ok(ctx.res, getStatisticsQuality(ctx.data, queryObject(ctx), user));
  });

  router.get("/api/statistics/downtime", async (ctx) => {
    const user = requirePermission(ctx, "statistics:read");
    ok(ctx.res, getStatisticsDowntime(ctx.data, queryObject(ctx), user));
  });

  router.get("/api/reports", async (ctx) => {
    requirePermission(ctx, "reports:read");
    ok(ctx.res, listReports(ctx.data, queryObject(ctx)));
  });

  router.post("/api/reports", async (ctx) => {
    const user = requirePermission(ctx, "reports:write");
    const body = await parseBody(ctx.req);
    const report = ctx.store.transaction((data) => createReport(data, body, user));
    ok(ctx.res, report, undefined, 201);
  });

  router.post("/api/reports/:id/review", async (ctx) => {
    const user = requirePermission(ctx, "reports:review");
    const body = await parseBody(ctx.req);
    const report = ctx.store.transaction((data) => reviewReport(data, ctx.params.id, body, user));
    ok(ctx.res, report);
  });

  router.get("/api/reports/:id/export", async (ctx) => {
    const user = requirePermission(ctx, "reports:read");
    const result = ctx.store.transaction((data) => exportReport(data, ctx.params.id, ctx.url.searchParams.get("format") || "excel", user));
    ctx.res.writeHead(200, {
      "content-type": result.contentType,
      "content-disposition": `attachment; filename="${result.fileName}"`,
      "x-export-path": result.filePath,
      "content-length": Buffer.byteLength(result.content)
    });
    ctx.res.end(result.content);
  });

  router.post("/api/imports/:type", async (ctx) => {
    const user = requirePermission(ctx, "imports:write");
    const body = await parseBody(ctx.req);
    const job = ctx.store.transaction((data) => importRows(data, ctx.params.type, body.rows, user, body.options || body));
    ok(ctx.res, job, undefined, 201);
  });

  router.post("/api/migrations/history", async (ctx) => {
    const user = requirePermission(ctx, "migrations:write");
    const body = await parseBody(ctx.req);
    const job = ctx.store.transaction((data) => migrateHistory(data, body, user));
    ok(ctx.res, job, undefined, 201);
  });

  router.get("/api/backups/config", async (ctx) => {
    requirePermission(ctx, "backups:read");
    ok(ctx.res, getBackupConfig(ctx.data));
  });

  router.put("/api/backups/config", async (ctx) => {
    const user = requirePermission(ctx, "backups:write");
    const body = await parseBody(ctx.req);
    const config = ctx.store.transaction((data) => updateBackupConfig(data, body, user));
    ok(ctx.res, config);
  });

  router.get("/api/backups", async (ctx) => {
    requirePermission(ctx, "backups:read");
    ok(ctx.res, listBackups(ctx.data));
  });

  router.post("/api/backups", async (ctx) => {
    const user = requirePermission(ctx, "backups:write");
    const body = await parseBody(ctx.req);
    const backup = ctx.store.transaction((data) => createBackup(data, body, user));
    ok(ctx.res, backup, undefined, 201);
  });

  router.post("/api/backups/automatic/run", async (ctx) => {
    const user = requirePermission(ctx, "backups:write");
    const backup = ctx.store.transaction((data) => runAutomaticBackupIfDue(data, user));
    ok(ctx.res, backup, undefined, backup.skipped ? 200 : 201);
  });

  router.post("/api/backups/restore", async (ctx) => {
    const user = requirePermission(ctx, "backups:write");
    const body = await parseBody(ctx.req);
    const result = ctx.store.transaction((data) => restoreBackup(data, body, user));
    ok(ctx.res, result);
  });

  registerWorkRecordRoutes(router, activeStore);

  const handler = withCors(async ({ req, res }) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
      const data = activeStore.getData();
      ensureCollections(data);
      const ctx = {
        req,
        res,
        url,
        query: Object.fromEntries(url.searchParams.entries()),
        data,
        store: activeStore,
        currentUser: resolveCurrentUser(req, data)
      };
      await router.handle(ctx);
    } catch (error) {
      fail(res, error);
    }
  });

  return (req, res) => handler({ req, res });
};

const resolveCurrentUser = (req, data) => {
  const token = getBearerToken(req);
  if (token) {
    return getUserBySessionToken(data, token);
  }
  const allowHeaderIdentity = process.env.NODE_ENV !== "production";
  const userId = allowHeaderIdentity ? req.headers["x-user-id"] || req.headers["x-actor-id"] : "";
  if (userId) {
    return data.users.find((user) => user.id === userId && user.status === "active") || null;
  }
  if (process.env.NODE_ENV !== "production" && process.env.DEV_IMPLICIT_ADMIN === "1") {
    return data.users.find((user) => user.username === "admin") || data.users[0] || null;
  }
  return null;
};

const queryObject = (ctx) => Object.fromEntries(ctx.url.searchParams.entries());
