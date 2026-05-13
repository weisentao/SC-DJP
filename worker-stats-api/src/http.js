import { ApiError } from "./utils.js";

export const ok = (res, data = null, meta = undefined, status = 200) => {
  const payload = { success: true, data };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  sendJson(res, status, payload);
};

export const created = (res, data) => ok(res, data, undefined, 201);

export const noContent = (res) => {
  res.writeHead(204);
  res.end();
};

export const fail = (res, error) => {
  const status = Number(error.status) || 500;
  const payload = {
    success: false,
    error: {
      code: error.code || "INTERNAL_ERROR",
      message: error.message || "Internal server error"
    }
  };
  if (error.details) {
    payload.error.details = error.details;
  }
  sendJson(res, status, payload);
};

export const notFound = () => {
  throw new ApiError(404, "NOT_FOUND", "Route not found");
};

export const sendJson = (res, status, payload) => {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body)
  });
  res.end(body);
};

export const sendText = (res, status, text, contentType = "text/plain; charset=utf-8") => {
  res.writeHead(status, {
    "content-type": contentType,
    "content-length": Buffer.byteLength(text)
  });
  res.end(text);
};

export const parseBody = async (req) => {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
    const length = chunks.reduce((sum, current) => sum + current.length, 0);
    if (length > 1024 * 1024) {
      throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Request body must be 1MB or smaller");
    }
  }
  if (chunks.length === 0) {
    return {};
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) {
    return {};
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON");
  }
};

export const getBearerToken = (req) => {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
};

export const withCors = (handler) => async (ctx) => {
  const { req, res } = ctx;
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("access-control-allow-headers", "content-type,authorization");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  await handler(ctx);
};
