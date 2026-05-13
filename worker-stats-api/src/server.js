import http from "node:http";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";

const server = http.createServer(createApp());

server.listen(port, host, () => {
  console.log(`worker-stats-api listening on http://${host}:${port}`);
});
