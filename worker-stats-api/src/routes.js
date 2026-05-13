import { created, getBearerToken, noContent, ok, parseBody, sendText } from "./http.js";
import { Router } from "./router.js";
import { getRegisterOptions, getUserBySessionToken, login, logout, recordFailedLogin, register } from "./services/authService.js";
import {
  createProcess,
  createTeam,
  createWorker,
  createWorkshop,
  deleteProcess,
  deleteTeam,
  deleteWorker,
  deleteWorkshop,
  listAuditLogs,
  listProcesses,
  listSettings,
  listTeams,
  listWorkers,
  listWorkshops,
  updateProcess,
  updateTeam,
  updateWorker,
  updateWorkshop,
  upsertSetting
} from "./services/baseDataService.js";
import { requirePermission } from "./permissions.js";
import { ApiError, removeSensitiveUserFields } from "./utils.js";

export const buildRouter = (store) => {
  const router = new Router();

  const health = ({ res }) => {
    ok(res, { status: "ok", service: "worker-stats-api" });
  };

  router.get("/health", health);
  router.get("/api/health", health);

  router.get("/", ({ res }) => {
    sendText(res, 200, "worker-stats-api is running\n");
  });

  router.post("/api/auth/login", async (ctx) => {
    const body = await parseBody(ctx.req);
    let result;
    try {
      result = store.transaction((data) => login(data, ctx, body));
    } catch (error) {
      if (error instanceof ApiError && error.code === "INVALID_CREDENTIALS") {
        store.transaction((data) => recordFailedLogin(data, ctx, body));
      }
      throw error;
    }
    ok(ctx.res, result);
  });

  router.get("/api/auth/register-options", (ctx) => {
    ok(ctx.res, getRegisterOptions(ctx.data));
  });

  router.post("/api/auth/register", async (ctx) => {
    const body = await parseBody(ctx.req);
    const result = store.transaction((data) => register(data, ctx, body));
    ok(ctx.res, result, undefined, 201);
  });

  router.post("/api/auth/logout", async (ctx) => {
    requirePermission(ctx, "auth:read");
    const token = getBearerToken(ctx.req);
    store.transaction((data) => logout(data, ctx, token));
    noContent(ctx.res);
  });

  router.get("/api/auth/me", (ctx) => {
    requirePermission(ctx, "auth:read");
    ok(ctx.res, { user: removeSensitiveUserFields(ctx.currentUser) });
  });

  router.get("/api/workshops", (ctx) => {
    const user = requirePermission(ctx, "workshops:read");
    const { items, meta } = listWorkshops(store.getData(), user, ctx.query);
    ok(ctx.res, items, meta);
  });

  router.post("/api/workshops", async (ctx) => {
    requirePermission(ctx, "workshops:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => createWorkshop(data, ctx, body));
    created(ctx.res, item);
  });

  router.put("/api/workshops/:id", async (ctx) => {
    requirePermission(ctx, "workshops:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateWorkshop(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.patch("/api/workshops/:id", async (ctx) => {
    requirePermission(ctx, "workshops:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateWorkshop(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.delete("/api/workshops/:id", (ctx) => {
    requirePermission(ctx, "workshops:write");
    const item = store.transaction((data) => deleteWorkshop(data, ctx, ctx.params.id));
    ok(ctx.res, item);
  });

  router.get("/api/teams", (ctx) => {
    const user = requirePermission(ctx, "teams:read");
    const { items, meta } = listTeams(store.getData(), user, ctx.query);
    ok(ctx.res, items, meta);
  });

  router.post("/api/teams", async (ctx) => {
    requirePermission(ctx, "teams:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => createTeam(data, ctx, body));
    created(ctx.res, item);
  });

  router.put("/api/teams/:id", async (ctx) => {
    requirePermission(ctx, "teams:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateTeam(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.patch("/api/teams/:id", async (ctx) => {
    requirePermission(ctx, "teams:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateTeam(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.delete("/api/teams/:id", (ctx) => {
    requirePermission(ctx, "teams:write");
    const item = store.transaction((data) => deleteTeam(data, ctx, ctx.params.id));
    ok(ctx.res, item);
  });

  router.get("/api/workers", (ctx) => {
    const user = requirePermission(ctx, "workers:read");
    const { items, meta } = listWorkers(store.getData(), user, ctx.query);
    ok(ctx.res, items, meta);
  });

  router.post("/api/workers", async (ctx) => {
    requirePermission(ctx, "workers:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => createWorker(data, ctx, body));
    created(ctx.res, item);
  });

  router.put("/api/workers/:id", async (ctx) => {
    requirePermission(ctx, "workers:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateWorker(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.patch("/api/workers/:id", async (ctx) => {
    requirePermission(ctx, "workers:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateWorker(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.delete("/api/workers/:id", (ctx) => {
    requirePermission(ctx, "workers:write");
    const item = store.transaction((data) => deleteWorker(data, ctx, ctx.params.id));
    ok(ctx.res, item);
  });

  router.get("/api/processes", (ctx) => {
    const user = requirePermission(ctx, "processes:read");
    const { items, meta } = listProcesses(store.getData(), user, ctx.query);
    ok(ctx.res, items, meta);
  });

  router.post("/api/processes", async (ctx) => {
    requirePermission(ctx, "processes:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => createProcess(data, ctx, body));
    created(ctx.res, item);
  });

  router.put("/api/processes/:id", async (ctx) => {
    requirePermission(ctx, "processes:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateProcess(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.patch("/api/processes/:id", async (ctx) => {
    requirePermission(ctx, "processes:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => updateProcess(data, ctx, ctx.params.id, body));
    ok(ctx.res, item);
  });

  router.delete("/api/processes/:id", (ctx) => {
    requirePermission(ctx, "processes:write");
    const item = store.transaction((data) => deleteProcess(data, ctx, ctx.params.id));
    ok(ctx.res, item);
  });

  router.get("/api/settings", (ctx) => {
    requirePermission(ctx, "settings:read");
    const { items, meta } = listSettings(store.getData(), ctx.query);
    ok(ctx.res, items, meta);
  });

  router.post("/api/settings", async (ctx) => {
    requirePermission(ctx, "settings:write");
    const body = await parseBody(ctx.req);
    const item = store.transaction((data) => upsertSetting(data, ctx, body));
    created(ctx.res, item);
  });

  router.get("/api/audit-logs", (ctx) => {
    const user = requirePermission(ctx, "auditLogs:read");
    const { items, meta } = listAuditLogs(store.getData(), user, ctx.query);
    ok(ctx.res, items, meta);
  });

  router.post("/api/dev/reset", (ctx) => {
    if (process.env.NODE_ENV === "production") {
      ctx.res.writeHead(404);
      ctx.res.end();
      return;
    }
    store.reset();
    ok(ctx.res, { reset: true });
  });

  return router;
};

export const attachCurrentUser = (store, ctx) => {
  const token = getBearerToken(ctx.req);
  const data = store.getData();
  ctx.currentUser = getUserBySessionToken(data, token);
};
