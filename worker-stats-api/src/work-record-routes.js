import { created, ok, parseBody } from "./http.js";
import { requirePermission } from "./permissions.js";
import { WorkRecordService } from "./work-record-service.js";

export const registerWorkRecordRoutes = (router, store) => {
  const service = new WorkRecordService(store);

  router.get("/api/work-records", async (ctx) => {
    const user = currentUser(ctx, "workRecords:read");
    const result = service.list(user, Object.fromEntries(ctx.url.searchParams.entries()));
    ok(ctx.res, result.items, result.meta);
  });

  router.post("/api/work-records", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    created(ctx.res, service.create(user, body));
  });

  router.get("/api/work-records/status-options", async (ctx) => {
    currentUser(ctx, "workRecords:read");
    ok(ctx.res, service.statusOptions());
  });

  router.post("/api/work-records/qr/parse", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.parseQrCode(user, body));
  });

  router.post("/api/mobile/qr/parse", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.parseQrCode(user, body));
  });

  router.post("/api/mobile/work-records/sync", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.syncMobileBatch(user, body));
  });

  router.get("/api/work-records/:id", async (ctx) => {
    const user = currentUser(ctx, "workRecords:read");
    ok(ctx.res, service.get(user, ctx.params.id));
  });

  router.patch("/api/work-records/:id", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.updatePending(user, ctx.params.id, body));
  });

  router.delete("/api/work-records/:id", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.deletePending(user, ctx.params.id, body.reason));
  });

  router.post("/api/work-records/:id/team-review", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.approveTeam(user, ctx.params.id, body));
  });

  router.post("/api/work-records/:id/workshop-review", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.approveWorkshop(user, ctx.params.id, body));
  });

  router.post("/api/work-records/batch-approve", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.batchApprove(user, body));
  });

  router.post("/api/work-records/:id/change-requests", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.requestChange(user, ctx.params.id, body), undefined, 201);
  });

  router.post("/api/work-records/:id/delete-requests", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.requestDelete(user, ctx.params.id, body), undefined, 201);
  });

  router.post("/api/change-requests/:id/review", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.approveChangeRequest(user, ctx.params.id, body));
  });

  router.post("/api/change-requests/:id/cancel", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.cancelChangeRequest(user, ctx.params.id, body));
  });

  router.post("/api/work-records/:id/undo-approval", async (ctx) => {
    const user = currentUser(ctx, "workRecords:write");
    const body = await parseBody(ctx.req);
    ok(ctx.res, service.undoApproval(user, ctx.params.id, body));
  });

  router.get("/api/work-records/:id/audit-trail", async (ctx) => {
    const user = currentUser(ctx, "workRecords:read");
    ok(ctx.res, service.auditTrail(user, ctx.params.id));
  });

  router.get("/api/statistics/work-records", async (ctx) => {
    const user = currentUser(ctx, "statistics:read");
    ok(ctx.res, service.effectiveSummary(user, Object.fromEntries(ctx.url.searchParams.entries())));
  });
};

const currentUser = (ctx, permission) => requirePermission(ctx, permission);
