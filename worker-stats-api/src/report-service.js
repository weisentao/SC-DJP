import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { addAuditLog, cloneForReport, ensureCollections, resolvePeriod } from "./domain.js";
import { getStatisticsSummary } from "./statistics-service.js";
import { ApiError, assertApi, newId, nowIso, normalizeOptionalText } from "./utils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const defaultExportsDir = path.join(rootDir, "exports", "reports");

const reviewRequiredPeriods = new Set(["monthly", "quarterly", "yearly"]);

export const createReport = (data, request, user) => {
  ensureCollections(data);
  const period = resolvePeriod(request);
  const scopeType = request.scopeType || "factory";
  const scopeId = request.scopeId || null;
  const summary = getStatisticsSummary(data, { ...request, ...period, period: "custom", scopeType, scopeId }, user);
  const requiresDirectorReview = reviewRequiredPeriods.has(period.type);
  const report = {
    id: newId("rpt-"),
    reportNo: makeReportNo(period.type),
    reportType: period.type,
    title: request.title || defaultReportTitle(period.type, scopeType),
    scopeType,
    scopeId,
    periodStart: period.startDate,
    periodEnd: period.endDate,
    generatedBy: user.id,
    generatedAt: nowIso(),
    status: requiresDirectorReview ? "pending_director_review" : "archived",
    requiresDirectorReview,
    reviewedBy: null,
    reviewedAt: null,
    reviewOpinion: "",
    archivedAt: requiresDirectorReview ? null : nowIso(),
    filePath: "",
    formatVersion: "factory-standard-v1",
    summary: cloneForReport(summary)
  };
  data.reports.push(report);
  addAuditLog(data, user, "reports", "generate", "report", report.id, { reportNo: report.reportNo, status: report.status });
  return report;
};

export const listReports = (data, query = {}) => {
  ensureCollections(data);
  let rows = data.reports;
  if (query.status) rows = rows.filter((report) => report.status === query.status);
  if (query.reportType) rows = rows.filter((report) => report.reportType === query.reportType);
  if (query.scopeType) rows = rows.filter((report) => report.scopeType === query.scopeType);
  return rows.slice().sort((left, right) => String(right.generatedAt).localeCompare(String(left.generatedAt)));
};

export const reviewReport = (data, id, body, user) => {
  ensureCollections(data);
  const report = data.reports.find((item) => item.id === id);
  assertApi(report, 404, "NOT_FOUND", "Report not found");
  assertApi(report.requiresDirectorReview, 400, "REPORT_REVIEW_NOT_REQUIRED", "This report does not require director review");
  assertApi(report.status === "pending_director_review", 409, "INVALID_REPORT_STATUS", "Only pending reports can be reviewed");
  const action = String(body.action || "approve").toLowerCase();
  assertApi(["approve", "reject"].includes(action), 400, "VALIDATION_ERROR", "action must be approve or reject");
  report.reviewedBy = user.id;
  report.reviewedAt = nowIso();
  report.reviewOpinion = normalizeOptionalText(body.opinion, 500);
  if (action === "approve") {
    report.status = "archived";
    report.archivedAt = nowIso();
  } else {
    report.status = "rejected";
    report.archivedAt = null;
  }
  data.reportReviews.push({
    id: newId("rrv-"),
    reportId: report.id,
    action,
    opinion: report.reviewOpinion,
    reviewerId: user.id,
    reviewedAt: report.reviewedAt
  });
  addAuditLog(data, user, "reports", action, "report", report.id, { status: report.status });
  return report;
};

export const exportReport = (data, id, format, user) => {
  ensureCollections(data);
  const report = data.reports.find((item) => item.id === id);
  if (!report) {
    throw new ApiError(404, "NOT_FOUND", "Report not found");
  }
  const normalized = String(format || "excel").toLowerCase();
  if (["excel", "csv", "xlsx"].includes(normalized)) {
    const content = renderReportCsv(report);
    const filePath = writeExportFile(report, "csv", content);
    report.filePath = filePath;
    addAuditLog(data, user, "reports", "export_excel", "report", report.id, { filePath });
    return { content, contentType: "text/csv; charset=utf-8", fileName: `${report.reportNo}.csv`, filePath };
  }
  if (normalized === "pdf") {
    const content = renderSimplePdf(report);
    const filePath = writeExportFile(report, "pdf", content, "binary");
    report.filePath = filePath;
    addAuditLog(data, user, "reports", "export_pdf", "report", report.id, { filePath });
    return { content, contentType: "application/pdf", fileName: `${report.reportNo}.pdf`, filePath };
  }
  throw new ApiError(400, "VALIDATION_ERROR", "format must be excel, csv, xlsx or pdf");
};

export const renderReportCsv = (report) => {
  const rows = [
    ["Report No", report.reportNo],
    ["Title", report.title],
    ["Period", `${report.periodStart} to ${report.periodEnd}`],
    ["Scope", `${report.scopeType}${report.scopeId ? `:${report.scopeId}` : ""}`],
    [],
    ["Metric", "Value"],
    ["Records", report.summary.totals.recordCount],
    ["Completed Qty", report.summary.totals.completedQty],
    ["Qualified Qty", report.summary.totals.qualifiedQty],
    ["Unqualified Qty", report.summary.totals.unqualifiedQty],
    ["Unqualified Rate", report.summary.totals.unqualifiedRate],
    ["Work Hours", report.summary.totals.workHours],
    ["Downtime Hours", report.summary.totals.downtimeHours],
    ["Training Hours", report.summary.totals.trainingHours],
    ["Rework Qty", report.summary.totals.reworkQty],
    ["Calculated Wage", report.summary.totals.calculatedWage]
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
};

const renderSimplePdf = (report) => {
  const lines = [
    "Factory Workload Report",
    `Report No: ${report.reportNo}`,
    `Title: ${report.title}`,
    `Period: ${report.periodStart} to ${report.periodEnd}`,
    `Records: ${report.summary.totals.recordCount}`,
    `Completed Qty: ${report.summary.totals.completedQty}`,
    `Qualified Qty: ${report.summary.totals.qualifiedQty}`,
    `Unqualified Rate: ${report.summary.totals.unqualifiedRate}`,
    `Calculated Wage: ${report.summary.totals.calculatedWage}`
  ];
  const stream = lines.map((line, index) => `BT /F1 12 Tf 50 ${760 - index * 18} Td (${escapePdf(line)}) Tj ET`).join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    `5 0 obj << /Length ${Buffer.byteLength(stream)} >> stream\n${stream}\nendstream endobj`
  ];
  return `%PDF-1.4\n${objects.join("\n")}\ntrailer << /Root 1 0 R >>\n%%EOF\n`;
};

const writeExportFile = (report, extension, content, encoding = "utf8") => {
  const exportsDir = process.env.WORKER_STATS_REPORT_EXPORT_DIR || defaultExportsDir;
  fs.mkdirSync(exportsDir, { recursive: true });
  const filePath = path.join(exportsDir, `${report.reportNo}.${extension}`);
  fs.writeFileSync(filePath, content, encoding);
  return filePath;
};

const csvCell = (value) => {
  if (value === undefined || value === null) return "";
  const text = String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
};

const escapePdf = (value) => String(value).replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");

const defaultReportTitle = (periodType, scopeType) => `${scopeType}-${periodType}-workload-report`;

const makeReportNo = (periodType) => `RPT-${periodType.toUpperCase()}-${Date.now()}`;
