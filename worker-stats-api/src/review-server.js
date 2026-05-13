import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const frontendDir = process.env.FRONTEND_DIR
  ? path.resolve(process.env.FRONTEND_DIR)
  : resolveFrontendDir();
const port = Number(process.env.PORT || 5002);
const host = process.env.HOST || "0.0.0.0";
const apiApp = createApp();

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/health" || url.pathname.startsWith("/api/")) {
    apiApp(req, res);
    return;
  }

  serveStatic(url.pathname, res);
});

server.listen(port, host, () => {
  console.log(`worker-stats review app listening on http://${host}:${port}`);
});

function serveStatic(requestPath, res) {
  const safePath = decodeURIComponent(requestPath).replace(/^\/+/, "") || "index.html";
  const filePath = path.resolve(frontendDir, safePath);

  if (!filePath.startsWith(frontendDir + path.sep) && filePath !== frontendDir) {
    sendNotFound(res);
    return;
  }

  const target = fs.existsSync(filePath) && fs.statSync(filePath).isFile()
    ? filePath
    : path.join(frontendDir, "index.html");

  fs.readFile(target, (error, content) => {
    if (error) {
      sendNotFound(res);
      return;
    }
    res.writeHead(200, {
      "content-type": contentType(target),
      "content-length": content.length,
      "cache-control": target.endsWith("index.html") ? "no-cache" : "public, max-age=300"
    });
    res.end(content);
  });
}

function sendNotFound(res) {
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Not found\n");
}

function contentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon"
  }[ext] || "application/octet-stream";
}

function resolveFrontendDir() {
  const candidates = [
    path.resolve(rootDir, "frontend"),
    path.resolve(rootDir, "..", "frontend")
  ];
  return candidates.find((candidate) => fs.existsSync(path.join(candidate, "index.html"))) || candidates[0];
}
