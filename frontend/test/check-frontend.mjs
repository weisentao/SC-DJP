import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const appPath = new URL("../src/app.js", import.meta.url);
const appFile = fileURLToPath(appPath);
const source = fs.readFileSync(appFile, "utf8");

execFileSync(process.execPath, ["--check", appFile], { stdio: "inherit" });

for (const expected of [
  "pending_team_review",
  "pending_workshop_review",
  "workDate",
  "workType",
  "calculatedWage",
  "POST /api/work-records/:id/team-review"
]) {
  assert.ok(source.includes(expected), `frontend app should include ${expected}`);
}

console.log("frontend static checks passed");
