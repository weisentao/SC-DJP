const ROLE_LABELS = {
  system_admin: "系统管理员",
  factory_director: "生产厂长",
  statistician: "统计人员",
  workshop_manager: "车间主管",
  team_leader: "班组长",
  worker: "一线工人",
};

const STATUS_LABELS = {
  draft: "草稿",
  team_pending: "待班组长审核",
  pending_team_review: "待班组长审核",
  pending_team_approval: "待班组长审核",
  team_rejected: "班组长驳回",
  supervisor_pending: "待车间主管审核",
  pending_workshop_review: "待车间主管审核",
  pending_workshop_approval: "待车间主管审核",
  supervisor_rejected: "车间主管驳回",
  workshop_rejected: "车间主管驳回",
  effective: "已生效",
  change_pending: "修改申请中",
  delete_pending: "删除申请中",
  voided: "已作废",
};

const SYNC_STATUS_LABELS = {
  pending: "待同步",
  syncing: "同步中",
  success: "同步成功",
  failed: "同步失败",
  conflict: "冲突确认",
  retry: "待重试",
};

const SYNC_STATUS_TONE = {
  pending: "warning",
  syncing: "info",
  success: "success",
  failed: "danger",
  conflict: "danger",
  retry: "warning",
};

const STATUS_TONE = {
  draft: "muted",
  team_pending: "warning",
  pending_team_review: "warning",
  pending_team_approval: "warning",
  team_rejected: "danger",
  supervisor_pending: "info",
  pending_workshop_review: "info",
  pending_workshop_approval: "info",
  supervisor_rejected: "danger",
  workshop_rejected: "danger",
  effective: "success",
  change_pending: "warning",
  delete_pending: "danger",
  voided: "muted",
};

const WORK_TYPE_LABELS = {
  piece: "计件",
  hourly: "计时",
  overtime: "加班",
  downtime: "停工",
  training: "培训",
  rework: "返工",
};

const UI_STATUS_ALIASES = {
  pending_team_review: "team_pending",
  pending_team_approval: "team_pending",
  pending_workshop_review: "supervisor_pending",
  pending_workshop_approval: "supervisor_pending",
  workshop_rejected: "supervisor_rejected",
};

const SERVER_TO_UI_STATUS = {
  pending_team_review: "team_pending",
  pending_team_approval: "team_pending",
  pending_workshop_review: "supervisor_pending",
  pending_workshop_approval: "supervisor_pending",
  workshop_rejected: "supervisor_rejected",
};

const UI_TO_SERVER_STATUS = {
  team_pending: "pending_team_review",
  supervisor_pending: "pending_workshop_review",
  supervisor_rejected: "workshop_rejected",
};

const REPORT_TYPE_TO_API = {
  日报: "daily",
  周报: "weekly",
  月报: "monthly",
  年报: "yearly",
  专项报表: "custom",
};

const REPORT_TYPE_LABELS = {
  daily: "日报",
  weekly: "周报",
  monthly: "月报",
  quarterly: "季报",
  yearly: "年报",
  custom: "专项报表",
};

const API_STORAGE = {
  baseUrl: "scdjp-api-base-url",
  token: "scdjp-api-token",
  expiresAt: "scdjp-api-expires-at",
  dataSource: "scdjp-data-source",
  reports: "scdjp-api-reports",
  currentReportId: "scdjp-current-report-id",
};

const DEFAULT_API_BASE_URL = window.location.protocol === "file:" ? "http://127.0.0.1:3001" : window.location.origin;

const API_LOGIN_HINTS = {
  admin: { username: "admin", password: "Admin@123456" },
  director: { username: "admin", password: "Admin@123456" },
  manager01: { username: "manager01", password: "Manager@123456" },
  leader0101: { username: "leader0101", password: "Leader@123456" },
  leader01: { username: "leader0101", password: "Leader@123456" },
  worker0101002: { username: "worker0101002", password: "Worker@123456" },
  worker01: { username: "worker0101002", password: "Worker@123456" },
  stat01: { username: "stat01", password: "Stat@123456" },
  stat: { username: "stat01", password: "Stat@123456" },
};

const MENU = [
  { id: "dashboard", label: "首页", icon: "⌂", roles: ["system_admin", "factory_director", "statistician", "workshop_manager", "team_leader", "worker"] },
  { id: "master", label: "基础资料", icon: "▦", roles: ["system_admin", "statistician", "workshop_manager", "team_leader"] },
  { id: "entry", label: "工作量录入", icon: "✎", roles: ["system_admin", "statistician", "workshop_manager", "team_leader", "worker"] },
  { id: "approval", label: "审核中心", icon: "✓", roles: ["system_admin", "factory_director", "workshop_manager", "team_leader"] },
  { id: "query", label: "查询追溯", icon: "⌕", roles: ["system_admin", "factory_director", "statistician", "workshop_manager", "team_leader", "worker"] },
  { id: "stats", label: "统计分析", icon: "▰", roles: ["system_admin", "factory_director", "statistician", "workshop_manager", "team_leader"] },
  { id: "salary", label: "本车间工资", icon: "￥", roles: ["system_admin", "workshop_manager", "statistician"] },
  { id: "reports", label: "统计报表", icon: "▤", roles: ["system_admin", "factory_director", "statistician", "workshop_manager", "team_leader", "worker"] },
  { id: "permissions", label: "权限菜单", icon: "◇", roles: ["system_admin", "factory_director", "statistician", "workshop_manager", "team_leader"] },
  { id: "settings", label: "系统设置", icon: "⚙", roles: ["system_admin"] },
];

const demoUsers = [
  { id: "u-admin", username: "admin", password: "123456", name: "系统管理员", role: "system_admin", scope: "全厂", firstLoginRequired: false },
  { id: "u-director", username: "director", password: "123456", name: "周厂长", role: "factory_director", scope: "全厂", firstLoginRequired: false },
  { id: "u-stat", username: "stat", password: "123456", name: "何统计", role: "statistician", scope: "冲压车间", workshopId: "w1", firstLoginRequired: false },
  { id: "u-manager", username: "manager01", password: "123456", name: "李主管", role: "workshop_manager", scope: "冲压车间", workshopId: "w1", firstLoginRequired: false },
  { id: "u-leader", username: "leader01", password: "123456", name: "王班长", role: "team_leader", scope: "冲压一组", workshopId: "w1", teamId: "t1", firstLoginRequired: true },
  { id: "u-worker", username: "worker01", password: "123456", name: "陈小林", role: "worker", scope: "本人", workerId: "wk1", workshopId: "w1", teamId: "t1", firstLoginRequired: false },
];

const seedWorkshops = [
    { id: "w1", code: "CJ01", name: "冲压车间", manager: "李主管", phone: "13800010001", status: "启用", description: "冲压、整形与返修工段" },
    { id: "w2", code: "CJ02", name: "装配车间", manager: "赵主管", phone: "13800010002", status: "启用", description: "总装、检验与包装" },
    { id: "w3", code: "CJ03", name: "喷涂车间", manager: "孙主管", phone: "13800010003", status: "启用", description: "前处理、喷涂、烘干" },
  ];

const seedTeams = [
    { id: "t1", code: "0101", name: "冲压一组", workshopId: "w1", leaderWorkerId: "wk1", memberCount: 18, status: "启用", description: "白班" },
    { id: "t2", code: "0102", name: "冲压二组", workshopId: "w1", leaderWorkerId: "wk4", memberCount: 16, status: "启用", description: "夜班" },
    { id: "t3", code: "0201", name: "装配一组", workshopId: "w2", leaderWorkerId: "wk5", memberCount: 22, status: "启用", description: "总装线" },
    { id: "t4", code: "0301", name: "喷涂一组", workshopId: "w3", leaderWorkerId: "wk7", memberCount: 12, status: "启用", description: "喷涂线" },
  ];

const seedWorkers = [
    { id: "wk1", code: "0101001", name: "陈小林", gender: "男", age: 31, hireDate: "2021-03-12", workshopId: "w1", teamId: "t1", position: "冲压工", wageType: "混合", pieceUnitPrice: 1.2, hourlyRate: 28, phone: "13910010001", status: "正常", remark: "班组骨干" },
    { id: "wk2", code: "0101002", name: "刘静", gender: "女", age: 29, hireDate: "2022-07-09", workshopId: "w1", teamId: "t1", position: "检验员", wageType: "计时", pieceUnitPrice: 0, hourlyRate: 30, phone: "13910010002", status: "正常", remark: "" },
    { id: "wk3", code: "0101003", name: "张强", gender: "男", age: 36, hireDate: "2019-11-18", workshopId: "w1", teamId: "t1", position: "冲压工", wageType: "计件", pieceUnitPrice: 1.35, hourlyRate: 26, phone: "13910010003", status: "正常", remark: "" },
    { id: "wk4", code: "0102001", name: "王启明", gender: "男", age: 40, hireDate: "2018-05-20", workshopId: "w1", teamId: "t2", position: "班组长", wageType: "混合", pieceUnitPrice: 1.25, hourlyRate: 35, phone: "13910010004", status: "正常", remark: "" },
    { id: "wk5", code: "0201001", name: "赵敏", gender: "女", age: 34, hireDate: "2020-09-02", workshopId: "w2", teamId: "t3", position: "装配工", wageType: "计件", pieceUnitPrice: 1.1, hourlyRate: 27, phone: "13910010005", status: "正常", remark: "" },
    { id: "wk6", code: "0201002", name: "韩磊", gender: "男", age: 28, hireDate: "2023-02-15", workshopId: "w2", teamId: "t3", position: "包装工", wageType: "计时", pieceUnitPrice: 0, hourlyRate: 24, phone: "13910010006", status: "正常", remark: "" },
    { id: "wk7", code: "0301001", name: "宋佳", gender: "女", age: 33, hireDate: "2021-10-21", workshopId: "w3", teamId: "t4", position: "喷涂工", wageType: "混合", pieceUnitPrice: 1.55, hourlyRate: 32, phone: "13910010007", status: "正常", remark: "" },
  ];

const seedProcesses = [
    { id: "p1", code: "P-101", name: "下料", workshopIds: ["w1"], description: "板材下料", pieceUnitPrice: 0.55, standardHours: 0.08, status: "启用", remark: "" },
    { id: "p2", code: "P-102", name: "冲孔", workshopIds: ["w1"], description: "自动冲孔", pieceUnitPrice: 0.8, standardHours: 0.1, status: "启用", remark: "" },
    { id: "p3", code: "P-201", name: "总装", workshopIds: ["w2"], description: "整机装配", pieceUnitPrice: 1.6, standardHours: 0.2, status: "启用", remark: "" },
    { id: "p4", code: "P-301", name: "喷涂", workshopIds: ["w3"], description: "表面喷涂", pieceUnitPrice: 1.9, standardHours: 0.25, status: "启用", remark: "" },
    { id: "p5", code: "P-302", name: "烘干", workshopIds: ["w3"], description: "烘干固化", pieceUnitPrice: 0.75, standardHours: 0.18, status: "停用", remark: "设备维护中" },
  ];

const seed = {
  workshops: seedWorkshops,
  teams: seedTeams,
  workers: seedWorkers,
  processes: seedProcesses,
  records: [
    record("r1", "wk1", "p1", "piece", "2026-05-13", "白班", 420, 410, 0, "team_pending", false, "u-worker", "待一级审核"),
    record("r2", "wk2", "p2", "hourly", "2026-05-13", "白班", 0, 0, 7.5, "team_pending", false, "u-leader", "协助录入"),
    record("r3", "wk3", "p2", "piece", "2026-05-12", "白班", 260, 220, 0, "supervisor_pending", true, "u-leader", "补录，需关注不合格率"),
    record("r4", "wk5", "p3", "piece", "2026-05-12", "白班", 360, 356, 0, "effective", false, "u-stat", "已归档日报"),
    record("r5", "wk6", "p3", "overtime", "2026-05-12", "晚班", 0, 0, 2, "effective", false, "u-stat", "周末加班"),
    record("r6", "wk7", "p4", "downtime", "2026-05-11", "白班", 0, 0, 1.5, "supervisor_pending", false, "u-stat", "设备故障停工"),
    record("r7", "wk1", "p2", "piece", "2026-05-10", "白班", 390, 390, 0, "team_rejected", false, "u-worker", "驳回后待修正"),
  ],
  settings: {
    weekRule: "周一至周日",
    normalBackfillDays: 3,
    teamAuditHours: 12,
    supervisorAuditHours: 24,
    pieceDeductRule: "不合格品不计件",
    overtimeWeekday: 1.5,
    overtimeWeekend: 2,
    overtimeHoliday: 3,
    downtimeRate: 0.6,
    backupTime: "02:00",
    backupPath: "D:\\SC-DJP\\backup",
    retentionMonths: 6,
    smsEnabled: true,
    mailEnabled: true,
  },
  backups: [
    { id: "b1", no: "BK202605130200", type: "自动", time: "2026-05-13 02:00", size: "128 MB", status: "成功", message: "本机与 NAS 双备份完成" },
    { id: "b2", no: "BK202605120200", type: "自动", time: "2026-05-12 02:00", size: "126 MB", status: "成功", message: "本机与 NAS 双备份完成" },
    { id: "b3", no: "BK202605110200", type: "自动", time: "2026-05-11 02:00", size: "125 MB", status: "失败", message: "NAS 路径不可达，已保留本机备份" },
  ],
  logs: [
    { id: "l1", type: "登录日志", user: "admin", module: "认证", action: "登录", result: "成功", ip: "192.168.1.24", time: "2026-05-13 08:03" },
    { id: "l2", type: "操作日志", user: "leader01", module: "工作量", action: "新增计件记录", result: "成功", ip: "192.168.1.65", time: "2026-05-13 08:42" },
    { id: "l3", type: "数据日志", user: "manager01", module: "审核", action: "驳回补录", result: "成功", ip: "192.168.1.50", time: "2026-05-12 17:31" },
    { id: "l4", type: "系统日志", user: "system", module: "备份", action: "自动备份", result: "失败", ip: "127.0.0.1", time: "2026-05-11 02:00" },
  ],
};

const defaultDemoData = () => ({
  ...structuredClone(seed),
  records: structuredClone(seed.records).map(normalizeRecord),
});

function record(id, workerId, processId, type, date, shift, completedQty, qualifiedQty, workHours, status, isBackfilled, submitterId, remark) {
  const worker = seedWorkers.find((item) => item.id === workerId) || {};
  const process = seedProcesses.find((item) => item.id === processId) || {};
  const unqualifiedQty = Math.max(0, Number(completedQty || 0) - Number(qualifiedQty || 0));
  const wage = type === "piece" || type === "rework"
    ? Number(qualifiedQty || completedQty || 0) * Number(process.pieceUnitPrice || 1)
    : Number(workHours || 0) * Number(worker.hourlyRate || 28) * (type === "overtime" ? 1.5 : type === "downtime" ? 0.6 : 1);
  return {
    id,
    recordNo: `WR-${date.replaceAll("-", "")}-${id.toUpperCase()}`,
    workerId,
    workshopId: worker.workshopId,
    teamId: worker.teamId,
    processId,
    type,
    date,
    shift,
    completedQty,
    qualifiedQty,
    unqualifiedQty,
    workHours,
    wage: round(wage),
    status,
    isBackfilled,
    backfillReason: isBackfilled ? "班组长补录历史数据" : "",
    submitterId,
    submittedAt: `${date} ${id === "r1" ? "08:42" : "17:20"}`,
    remark,
    syncStatus: "success",
    approvals: status === "effective" ? [
      { level: "班组长", approver: "王班长", action: "通过", opinion: "数量核对无误", time: `${date} 18:05`, from: "待班组长审核", to: "待车间主管审核" },
      { level: "车间主管", approver: "李主管", action: "通过", opinion: "同意生效", time: `${date} 19:10`, from: "待车间主管审核", to: "已生效" },
    ] : [],
    history: [
      { time: `${date} 08:40`, user: "录入人", action: "创建记录", detail: "提交工作量记录" },
    ],
  };
}

const state = {
  page: "dashboard",
  data: loadData(),
  users: loadUsers(),
  currentUser: loadCurrentUser(),
  api: {
    baseUrl: normalizeStoredApiBaseUrl(localStorage.getItem(API_STORAGE.baseUrl)),
    token: localStorage.getItem(API_STORAGE.token) || "",
    expiresAt: localStorage.getItem(API_STORAGE.expiresAt) || "",
  },
  dataSource: localStorage.getItem(API_STORAGE.dataSource) || "demo",
  apiOnline: false,
  apiError: "",
  loading: false,
  lastSyncAt: localStorage.getItem("scdjp-last-sync-at") || "",
  reports: loadReports(),
  currentReportId: localStorage.getItem(API_STORAGE.currentReportId) || "",
  firstLoginUser: null,
  toast: null,
  modal: null,
  drawer: null,
  authMode: "login",
  registerOptions: null,
  masterTab: "workers",
  approvalLevel: "auto",
  reportType: "日报",
  queryPage: 1,
  querySort: "date_desc",
  selectedApproval: new Set(),
  filters: {},
  offline: JSON.parse(localStorage.getItem("scdjp-offline") || "false"),
  queue: JSON.parse(localStorage.getItem("scdjp-queue") || "[]"),
  networkMode: localStorage.getItem("scdjp-network-mode") || (JSON.parse(localStorage.getItem("scdjp-offline") || "false") ? "offline" : "online"),
};

const app = document.querySelector("#app");

function normalizeStoredApiBaseUrl(value) {
  if (!value || value === "http://localhost:3000" || value === "http://127.0.0.1:3001") return DEFAULT_API_BASE_URL;
  return value;
}

function loadData() {
  const raw = localStorage.getItem("scdjp-data");
  if (!raw) return defaultDemoData();
  try {
    const data = JSON.parse(raw);
    data.records = (data.records || []).map(normalizeRecord);
    return data;
  } catch {
    return defaultDemoData();
  }
}

function normalizeRecord(row) {
  const status = SERVER_TO_UI_STATUS[row.status] || UI_STATUS_ALIASES[row.status] || row.status || "team_pending";
  const type = row.type || row.workType || "piece";
  const date = row.date || row.workDate || "";
  const wage = row.wage ?? row.calculatedWage ?? 0;
  return {
    ...row,
    status,
    type,
    workType: row.workType || type,
    date,
    workDate: row.workDate || date,
    wage,
    calculatedWage: row.calculatedWage ?? wage,
    syncStatus: row.syncStatus === "同步成功" ? "success" : row.syncStatus === "未同步" ? "pending" : row.syncStatus || "success",
  };
}

function loadUsers() {
  const raw = localStorage.getItem("scdjp-users");
  if (!raw) return structuredClone(demoUsers);
  try {
    return normalizeUsers(JSON.parse(raw));
  } catch {
    return structuredClone(demoUsers);
  }
}

function loadReports() {
  const raw = localStorage.getItem(API_STORAGE.reports);
  if (!raw) return [];
  try {
    return JSON.parse(raw).map(normalizeReport);
  } catch {
    return [];
  }
}

function normalizeUsers(users) {
  const defaults = new Map(demoUsers.map((user) => [user.id, user]));
  return users.map((user) => {
    if (Array.isArray(user.roles)) return normalizeApiUser(user);
    const apiHint = API_LOGIN_HINTS[user.username];
    if (apiHint) return { ...user, password: apiHint.password };
    const fallback = defaults.get(user.id);
    if (fallback?.role === "statistician") {
      return { ...fallback, ...user, scope: fallback.scope, workshopId: fallback.workshopId };
    }
    return { ...fallback, ...user };
  });
}

function loadCurrentUser() {
  const raw = localStorage.getItem("scdjp-current-user");
  if (!raw) return null;
  try {
    const user = JSON.parse(raw);
    if (user.role === "statistician") {
      const fallback = demoUsers.find((item) => item.role === "statistician");
      return { ...user, scope: fallback.scope, workshopId: fallback.workshopId };
    }
    return user;
  } catch {
    return null;
  }
}

function persist() {
  localStorage.setItem("scdjp-data", JSON.stringify(state.data));
  localStorage.setItem("scdjp-users", JSON.stringify(state.users));
  localStorage.setItem("scdjp-offline", JSON.stringify(state.offline));
  localStorage.setItem("scdjp-queue", JSON.stringify(state.queue));
  localStorage.setItem("scdjp-network-mode", state.networkMode);
  localStorage.setItem(API_STORAGE.baseUrl, state.api.baseUrl);
  localStorage.setItem(API_STORAGE.dataSource, state.dataSource);
  localStorage.setItem(API_STORAGE.reports, JSON.stringify(state.reports));
  localStorage.setItem(API_STORAGE.currentReportId, state.currentReportId || "");
  localStorage.setItem("scdjp-last-sync-at", state.lastSyncAt || "");
  if (state.api.token) {
    localStorage.setItem(API_STORAGE.token, state.api.token);
    localStorage.setItem(API_STORAGE.expiresAt, state.api.expiresAt || "");
  } else {
    localStorage.removeItem(API_STORAGE.token);
    localStorage.removeItem(API_STORAGE.expiresAt);
  }
  if (state.currentUser) {
    localStorage.setItem("scdjp-current-user", JSON.stringify(state.currentUser));
  } else {
    localStorage.removeItem("scdjp-current-user");
  }
}

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function round(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function money(value) {
  return `¥${Number(value || 0).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function today() {
  return "2026-05-13";
}

function byId(collection, id) {
  return state.data[collection].find((item) => item.id === id);
}

function currentRole() {
  return state.currentUser?.role || "";
}

function isAdminConsole() {
  return currentRole() === "system_admin";
}

function canUse(menuId) {
  const menu = MENU.find((item) => item.id === menuId);
  return Boolean(menu && menu.roles.includes(currentRole()));
}

function menuItemsForCurrentUser() {
  const role = currentRole();
  const preferred = {
    worker: ["entry", "query", "reports"],
    team_leader: ["entry", "approval", "query", "dashboard"],
    workshop_manager: ["approval", "entry", "query", "stats", "reports"],
    statistician: ["entry", "master", "query", "stats", "reports"],
    factory_director: ["dashboard", "approval", "stats", "reports", "query"],
  }[role];
  const source = preferred || MENU.map((item) => item.id);
  return source
    .map((id) => MENU.find((item) => item.id === id))
    .filter((item) => item && item.roles.includes(role));
}

function defaultPageForUser(user = state.currentUser) {
  const role = user?.role || "";
  if (role === "worker") return "entry";
  if (["team_leader", "workshop_manager"].includes(role)) return "approval";
  if (role === "statistician") return "entry";
  return "dashboard";
}

function canWriteMaster() {
  return ["system_admin", "statistician"].includes(currentRole());
}

function canReviewDirectorReports() {
  return ["system_admin", "factory_director"].includes(currentRole());
}

function canExportSalary() {
  return ["system_admin", "workshop_manager", "statistician"].includes(currentRole());
}

function canApproveRecord(row) {
  const role = currentRole();
  if (role === "system_admin") return ["team_pending", "supervisor_pending", "delete_pending", "change_pending"].includes(row.status);
  if (role === "team_leader") return row.status === "team_pending" && row.teamId === state.currentUser.teamId;
  if (role === "workshop_manager") return ["supervisor_pending", "delete_pending", "change_pending"].includes(row.status) && row.workshopId === state.currentUser.workshopId;
  if (role === "factory_director") return ["delete_pending", "change_pending"].includes(row.status);
  return false;
}

function scopeRecords(records = state.data.records) {
  const user = state.currentUser;
  if (!user) return [];
  if (["system_admin", "factory_director"].includes(user.role)) return records;
  if (user.role === "statistician") return records.filter((row) => row.workshopId === user.workshopId);
  if (user.role === "workshop_manager") return records.filter((row) => row.workshopId === user.workshopId);
  if (user.role === "team_leader") return records.filter((row) => row.teamId === user.teamId);
  if (user.role === "worker") return records.filter((row) => row.workerId === user.workerId || row.submitterId === user.id);
  return [];
}

function workerName(id) {
  return byId("workers", id)?.name || "-";
}

function workshopName(id) {
  return byId("workshops", id)?.name || "-";
}

function teamName(id) {
  return byId("teams", id)?.name || "-";
}

function processName(id) {
  return byId("processes", id)?.name || "-";
}

function tag(label, tone = "muted") {
  return `<span class="tag tag-${tone}">${esc(label)}</span>`;
}

function statusTag(status) {
  const normalized = UI_STATUS_ALIASES[status] || status;
  return tag(STATUS_LABELS[normalized] || STATUS_LABELS[status] || status, STATUS_TONE[normalized] || STATUS_TONE[status] || "muted");
}

function syncStatusTag(status) {
  return tag(SYNC_STATUS_LABELS[status] || status || "待同步", SYNC_STATUS_TONE[status] || "muted");
}

function syncSummary() {
  const rows = state.data.records;
  return {
    pending: state.queue.filter((item) => item.status !== "success").length,
    success: rows.filter((row) => row.syncStatus === "success").length,
    failed: state.queue.filter((item) => ["failed", "conflict", "retry"].includes(item.status)).length,
  };
}

function networkCopy() {
  if (state.dataSource === "api" && !state.api.token) return { title: "登录过期", detail: "本地记录已保留，重新登录后继续同步。", tone: "danger" };
  if (state.networkMode === "offline") return { title: "无网离线", detail: "只写入本机缓存，恢复网络后手动同步。", tone: "warning" };
  if (state.networkMode === "weak") return { title: "弱网保护", detail: "先保存本地，再尝试同步；失败保留待重试。", tone: "warning" };
  return state.dataSource === "api"
    ? { title: "接口在线", detail: "提交后写入后端并进入班组长初审。", tone: "success" }
    : { title: "演示在线", detail: "当前使用浏览器演示数据，不写入后端。", tone: "warning" };
}

function apiHeaders() {
  const headers = { "content-type": "application/json" };
  if (state.api.token) headers.authorization = `Bearer ${state.api.token}`;
  return headers;
}

function normalizeApiUser(user = {}) {
  const role = user.role || user.roles?.[0] || "worker";
  const demoFallback = demoUsers.find((item) => item.username === user.username || item.role === role) || {};
  return {
    id: user.id,
    username: user.username || user.id || "",
    name: user.name || user.displayName || user.username || user.id || "未命名用户",
    password: API_LOGIN_HINTS[user.username]?.password || demoFallback.password || "123456",
    role,
    roles: user.roles || [role],
    scope: user.scope || scopeLabel(user),
    workerId: user.workerId || null,
    workshopId: user.workshopId || null,
    teamId: user.teamId || null,
    firstLoginRequired: Boolean(user.firstLoginRequired),
    disabled: user.status && user.status !== "active",
    apiSource: true,
  };
}

function fallbackRegisterOptions() {
  return {
    roles: [
      { value: "factory_director", label: "生产厂长", scope: "factory" },
      { value: "statistician", label: "统计人员", scope: "workshop" },
      { value: "workshop_manager", label: "车间主管", scope: "workshop" },
      { value: "team_leader", label: "班组长", scope: "team" },
      { value: "worker", label: "一线工人", scope: "self" },
    ],
    workshops: state.data.workshops.map((item) => ({ id: item.id, code: item.code, name: item.name })),
    teams: state.data.teams.map((item) => ({ id: item.id, code: item.code, name: item.name, workshopId: item.workshopId })),
    workers: state.data.workers.map((item) => ({ id: item.id, code: item.code, name: item.name, workshopId: item.workshopId, teamId: item.teamId })),
  };
}

async function loadRegisterOptions() {
  try {
    state.registerOptions = await apiRequest("/api/auth/register-options");
  } catch {
    state.registerOptions = fallbackRegisterOptions();
  }
}

function scopeLabel(user = {}) {
  if (user.roles?.includes("system_admin") || user.roles?.includes("factory_director")) return "全厂";
  if (user.teamId) return "本班组";
  if (user.workshopId) return "本车间";
  if (user.workerId) return "本人";
  return "全厂";
}

function activeText(value, kind = "base") {
  if (value === "active") return kind === "worker" ? "正常" : "启用";
  if (value === "inactive") return "停用";
  if (value === "resigned") return "离职";
  if (value === "disabled") return "禁用";
  return value || (kind === "worker" ? "正常" : "启用");
}

function apiStatus(value, kind = "base") {
  if (["启用", "正常"].includes(value)) return "active";
  if (value === "离职") return "resigned";
  if (value === "禁用") return kind === "worker" ? "disabled" : "inactive";
  if (value === "停用") return "inactive";
  return value || "active";
}

function normalizeApiDataSet(dataset) {
  return {
    workshops: (dataset.workshops || state.data.workshops).map(normalizeApiWorkshop),
    teams: (dataset.teams || state.data.teams).map(normalizeApiTeam),
    workers: (dataset.workers || state.data.workers).map(normalizeApiWorker),
    processes: (dataset.processes || state.data.processes).map(normalizeApiProcess),
    records: (dataset.records || state.data.records).map(normalizeRecord),
    settings: Array.isArray(dataset.settings)
      ? normalizeApiSettings(dataset.settings, dataset.backupConfig)
      : { ...state.data.settings, ...(dataset.settings || {}) },
    backups: (dataset.backups || state.data.backups).map(normalizeBackup),
    logs: (dataset.logs || state.data.logs).map(normalizeAuditLog),
  };
}

function normalizeApiWorkshop(item = {}) {
  return {
    ...item,
    manager: item.manager ?? item.managerName ?? "",
    status: activeText(item.status),
  };
}

function normalizeApiTeam(item = {}) {
  return {
    ...item,
    memberCount: item.memberCount ?? state.data.workers.filter((worker) => worker.teamId === item.id).length,
    status: activeText(item.status),
  };
}

function normalizeApiWorker(item = {}) {
  return {
    ...item,
    gender: { male: "男", female: "女", unknown: "未知" }[item.gender] || item.gender || "",
    wageType: { piece: "计件", hourly: "计时", mixed: "混合" }[item.wageType] || item.wageType || "计件",
    status: activeText(item.status, "worker"),
  };
}

function normalizeApiProcess(item = {}) {
  return {
    ...item,
    workshopIds: item.workshopIds || (item.workshopId ? [item.workshopId] : []),
    status: activeText(item.status),
  };
}

function normalizeApiRecord(row = {}) {
  return normalizeRecord({
    ...row,
    type: row.type || row.workType,
    date: row.date || row.workDate,
    wage: row.wage ?? row.calculatedWage,
    approvals: row.approvals || [],
    history: row.history || [{ time: row.submittedAt || row.createdAt || "", user: row.submitterId || row.createdBy || "", action: "提交工作量", detail: row.remark || "" }],
    syncStatus: "success",
  });
}

function useDemoMode(message = "已切换为演示数据") {
  state.dataSource = "demo";
  state.apiOnline = false;
  state.apiError = "";
  state.data = defaultDemoData();
  state.users = structuredClone(demoUsers);
  state.currentReportId = "";
  state.reports = [];
  persist();
  setToast(message, "warning");
}

function normalizeApiSettings(items = [], backupConfig = {}) {
  const map = new Map(items.map((item) => [item.key, item.value]));
  return {
    ...state.data.settings,
    normalBackfillDays: Number(map.get("backfill.normalDays") ?? state.data.settings.normalBackfillDays),
    overtimeWeekday: Number(map.get("wage.overtime.weekday") ?? state.data.settings.overtimeWeekday),
    overtimeWeekend: Number(map.get("wage.overtime.weekend") ?? state.data.settings.overtimeWeekend),
    overtimeHoliday: Number(map.get("wage.overtime.holiday") ?? state.data.settings.overtimeHoliday),
    downtimeRate: Number(map.get("wage.downtime.companyRate") ?? state.data.settings.downtimeRate),
    backupTime: backupConfig.scheduleTime || state.data.settings.backupTime,
    backupPath: backupConfig.localPath || state.data.settings.backupPath,
    retentionMonths: Number(backupConfig.retentionMonths ?? state.data.settings.retentionMonths),
  };
}

function normalizeBackup(item = {}) {
  const size = item.size || (item.fileSize ? `${Math.max(1, Math.round(item.fileSize / 1024))} KB` : "-");
  return {
    id: item.id,
    no: item.no || item.backupNo || "-",
    type: item.type || (item.backupType === "automatic" ? "自动" : "手动"),
    time: item.time || formatTime(item.createdAt),
    size,
    status: { success: "成功", partial_success: "部分成功", failed: "失败", expired: "已过期" }[item.status] || item.status || "-",
    message: item.message || "",
    raw: item,
  };
}

function normalizeAuditLog(log = {}) {
  return {
    id: log.id,
    type: log.type || "操作日志",
    user: log.user || log.username || log.userId || "-",
    module: log.module || "-",
    action: log.action || "-",
    result: log.result === "failure" ? "失败" : "成功",
    ip: log.ip || log.ipAddress || "-",
    time: log.time || formatTime(log.createdAt),
  };
}

function normalizeReport(report = {}) {
  return {
    ...report,
    label: `${formatDate(report.generatedAt || report.createdAt)} ${REPORT_TYPE_LABELS[report.reportType] || report.reportType || "报表"}`,
  };
}

function formatDate(value) {
  return value ? String(value).slice(0, 10) : today();
}

function formatTime(value) {
  if (!value) return "-";
  return String(value).replace("T", " ").slice(0, 16);
}

function normalizeApiPayload(payload) {
  if (payload && payload.success === true) return payload.data;
  return payload;
}

function isAuthError(error) {
  return error?.status === 401 || error?.code === "UNAUTHENTICATED" || error?.code === "INVALID_CREDENTIALS";
}

const API_ERROR_CODE_MESSAGES = {
  API_ERROR: "接口请求失败，请稍后重试",
  BACKUP_FILE_NOT_FOUND: "备份文件不存在",
  DATA_SCOPE_DENIED: "当前账号没有该数据范围的权限",
  DUPLICATE_CODE: "编号已存在，请更换后重试",
  DUPLICATE_RECORD: "记录编号已存在，请勿重复导入",
  DUPLICATE_WORK_RECORD: "同一工人、日期、班次和工序不能重复提交",
  FORBIDDEN: "当前账号没有权限执行此操作",
  INVALID_BACKUP_FILE: "备份文件无效",
  INVALID_CREDENTIALS: "账号或密码错误",
  INVALID_JSON: "提交内容格式错误，请刷新后重试",
  INVALID_REPORT_STATUS: "当前报表状态不允许审核",
  INVALID_STATUS: "当前记录状态不允许执行此操作",
  LOCKED_RECORD: "已生效记录不能直接修改，请发起变更申请",
  NO_APPROVAL_TO_UNDO: "没有可撤回的审核记录",
  NOT_FOUND: "数据不存在或已被删除",
  PAYLOAD_TOO_LARGE: "提交内容过大，请减少数据量后重试",
  PROCESS_NOT_FOUND: "工序不存在或已停用",
  PROCESS_CODE_REQUIRED: "二维码必须包含工序编码",
  PROCESS_INACTIVE: "工序已停用",
  PROCESS_SCOPE_CONFLICT: "该工序不适用于所选车间",
  QR_INVALID_JSON: "二维码内容不是有效 JSON",
  QR_EXPIRED: "二维码已过期",
  QR_PROCESS_NOT_FOUND: "二维码中的工序不存在",
  QR_PROCESS_SCOPE_CONFLICT: "二维码工序不适用于该工人车间",
  QR_WORKER_NOT_FOUND: "二维码中的工人不存在",
  REPORT_REVIEW_NOT_REQUIRED: "该报表不需要厂长审核",
  RESTORE_CONFIRM_REQUIRED: "恢复前需要输入确认标识",
  TEAM_NOT_FOUND: "班组不存在或已停用",
  UNAUTHENTICATED: "请先登录后再操作",
  UNDO_EXPIRED: "审核已超过可撤回时限",
  UNIQUE_CONSTRAINT: "数据已存在，请检查编号或名称",
  USERNAME_EXISTS: "账号已存在，请换一个账号",
  VALIDATION_ERROR: "填写内容不完整或格式不正确",
  VERSION_CONFLICT: "数据已被其他操作更新，请刷新后重试",
  WORKER_CODE_EXHAUSTED: "该车间班组的工人编号已用完",
  WORKER_CODE_REQUIRED: "二维码必须包含工人编码",
  WORKER_DISABLED: "工人已停用或离职",
  WORKER_NOT_FOUND: "工人不存在或已停用",
  WORKSHOP_NOT_FOUND: "车间不存在或已停用",
};

const API_ERROR_MESSAGE_PATTERNS = [
  [/Username or password is incorrect/i, "账号或密码错误"],
  [/Username already exists/i, "账号已存在，请换一个账号"],
  [/Username can only contain/i, "账号只能包含字母、数字、点、下划线或短横线"],
  [/Password must be at least/i, "密码至少需要 6 位"],
  [/Invalid role for registration/i, "请选择正确的身份类别"],
  [/Workshop not found/i, "车间不存在或已停用"],
  [/Team not found/i, "班组不存在或已停用"],
  [/Worker not found/i, "工人不存在或已停用"],
  [/Leader worker must belong/i, "绑定的工人必须属于所选班组"],
  [/Login is required/i, "请先登录后再操作"],
  [/Permission .* is required/i, "当前账号没有权限执行此操作"],
  [/Current user cannot access this workshop data/i, "当前账号不能访问该车间数据"],
  [/Current user cannot access this team data/i, "当前账号不能访问该班组数据"],
  [/Current user cannot access this worker data/i, "当前账号不能访问该工人数据"],
  [/Statistician salary\/data permissions are limited/i, "统计人员只能查看本车间的数据"],
  [/Record is outside current user's data scope/i, "该记录不在当前账号的数据范围内"],
  [/User cannot submit work records for this worker/i, "当前账号不能为该工人提交工作量"],
  [/User cannot modify this pending work record/i, "当前账号不能修改这条待审记录"],
  [/Only the team leader for this team can perform first approval/i, "只有该班组的班组长可以进行初审"],
  [/Only the workshop manager for this workshop can perform final approval/i, "只有该车间主管可以进行终审"],
  [/Only system admin can perform final delete approval/i, "只有管理员可以进行最终删除确认"],
  [/Only requester or admin can cancel a change request/i, "只有申请人或管理员可以取消变更申请"],
  [/Route not found/i, "接口不存在，请检查服务版本"],
  [/Request body must be valid JSON/i, "提交内容格式错误，请刷新后重试"],
  [/Request body must be 1MB or smaller/i, "提交内容过大，请减少数据量后重试"],
  [/is required$/i, "必填项不能为空"],
  [/cannot be empty$/i, "必填项不能为空"],
  [/must be \d+ characters or fewer/i, "填写内容长度超过限制"],
  [/must be exactly two digits/i, "编号必须是两位数字"],
  [/must be one of:/i, "请选择系统允许的选项"],
  [/must be YYYY-MM-DD/i, "日期格式应为 YYYY-MM-DD"],
  [/must be a valid datetime/i, "时间格式不正确"],
  [/must be a positive integer/i, "请输入大于 0 的整数"],
  [/must be greater than 0/i, "请输入大于 0 的数值"],
  [/must be a non-negative number/i, "请输入不小于 0 的数值"],
  [/qualifiedQty cannot (be greater than|exceed) completedQty/i, "合格数量不能大于完成数量"],
  [/completedQty must be greater than 0/i, "完成数量必须大于 0"],
  [/workHours must be greater than 0/i, "工时必须大于 0"],
  [/workHours must (increase by|use) 0\.5 hour/i, "工时必须按 0.5 小时递增"],
  [/processId is required/i, "请选择工序"],
  [/processId is not enabled/i, "所选工序未在该车间启用"],
  [/workerId cannot be changed after creation/i, "创建后不能更换工人"],
  [/worker workshopId must match the selected team/i, "工人车间必须和所选班组一致"],
  [/Process is not enabled for record workshop/i, "所选工序未在该记录车间启用"],
  [/Disabled process cannot be used/i, "停用工序不能用于新增记录"],
  [/backfillReason is required/i, "补录记录必须填写补录原因"],
  [/teamId must belong to workshopId/i, "所选班组不属于该车间"],
  [/Team workshop cannot be changed after creation/i, "创建后不能更换班组所属车间"],
  [/action must be approve or reject/i, "审核动作必须是通过或驳回"],
  [/Effective record changes must be started by the team leader/i, "已生效记录的修改申请需由班组长发起"],
  [/Delete requests must be started by the workshop manager/i, "删除申请需由车间主管发起"],
  [/Only effective records can enter change flow/i, "只有已生效记录才能发起修改申请"],
  [/Only effective records can enter delete flow/i, "只有已生效记录才能发起删除申请"],
  [/Record is not waiting for team leader review/i, "记录当前不是待班组长审核状态"],
  [/Record is not waiting for workshop manager review/i, "记录当前不是待车间主管审核状态"],
  [/Record .* is not waiting for approval/i, "记录当前不是待审核状态"],
  [/Change request cannot be approved in current status/i, "当前变更申请状态不允许审核"],
  [/Effective work records cannot be directly modified/i, "已生效记录不能直接修改，请发起变更申请"],
  [/Effective work records require a change request/i, "已生效记录需要走变更申请"],
  [/Same worker\/date\/shift\/process cannot be submitted repeatedly/i, "同一工人、日期、班次和工序不能重复提交"],
  [/Server already has a record for the same worker\/date\/shift\/process/i, "服务端已存在同一工人、日期、班次和工序的记录"],
  [/Server record has been reviewed or is effective/i, "服务端记录已审核或已生效，不能自动覆盖"],
  [/Server record version has changed/i, "服务端记录版本已变化，请处理冲突"],
  [/clientRecordId is required/i, "本地记录缺少同步编号"],
  [/QR code must include shift/i, "二维码必须包含班次"],
  [/QR code has expired/i, "二维码已过期"],
  [/QR code JSON payload is invalid/i, "二维码内容不是有效 JSON"],
  [/QR code must include worker code/i, "二维码必须包含工人编码"],
  [/Worker does not exist/i, "工人不存在"],
  [/Worker is disabled or resigned/i, "工人已停用或离职"],
  [/QR code must include process code/i, "二维码必须包含工序编码"],
  [/Process does not exist/i, "工序不存在"],
  [/Process is inactive/i, "工序已停用"],
  [/Process is not enabled for worker workshop/i, "工序未在该工人车间启用"],
  [/downtimeStart and downtimeEnd are required/i, "停工记录必须填写开始和结束时间"],
  [/downtimeEnd must be after downtimeStart/i, "停工结束时间必须晚于开始时间"],
  [/trainingStart and trainingEnd are required/i, "培训记录必须填写开始和结束时间"],
  [/trainingEnd must be after trainingStart/i, "培训结束时间必须晚于开始时间"],
  [/Workshop code already exists/i, "车间编号已存在"],
  [/Team code already exists/i, "班组编号已存在"],
  [/Process code .* already exists/i, "工序编号已存在"],
  [/Worker code .* already exists/i, "工人编号已存在"],
  [/recordNo .* already exists/i, "记录编号已存在"],
  [/Worker code is generated automatically/i, "工人编号由系统自动生成，不能手动填写或修改"],
  [/Workshop has teams and cannot be deleted/i, "该车间下已有班组，不能删除"],
  [/Team has workers and cannot be deleted/i, "该班组下已有工人，不能删除"],
  [/confirm must be RESTORE/i, "恢复前请输入确认标识 RESTORE"],
  [/Backup record not found/i, "备份记录不存在"],
  [/Backup file not found/i, "备份文件不存在"],
  [/Backup file is invalid/i, "备份文件无效"],
  [/retentionMonths must be 1-36/i, "备份保留月数必须在 1 到 36 之间"],
  [/months must be 1-24/i, "迁移月份必须在 1 到 24 之间"],
  [/Unsupported period/i, "不支持的统计周期"],
  [/Unsupported import type/i, "不支持的导入类型"],
  [/Unsupported workType/i, "不支持的工作量类型"],
  [/format must be excel, csv, xlsx or pdf/i, "导出格式必须是 Excel、CSV、XLSX 或 PDF"],
  [/Report not found/i, "报表不存在"],
  [/Internal server error/i, "服务器异常，请稍后重试"],
  [/NetworkError|Failed to fetch|fetch failed/i, "无法连接后端服务，请检查 API 地址或网络"],
];

function translateApiError(code, message, status) {
  const text = String(message || "");
  if (/[\u4e00-\u9fa5]/.test(text)) return text;
  for (const [pattern, translated] of API_ERROR_MESSAGE_PATTERNS) {
    if (pattern.test(text)) return translated;
  }
  if (code && API_ERROR_CODE_MESSAGES[code]) return API_ERROR_CODE_MESSAGES[code];
  if (status === 401) return "请先登录后再操作";
  if (status === 403) return "当前账号没有权限执行此操作";
  if (status === 404) return "数据不存在或接口不存在";
  if (status === 409) return "数据状态冲突，请刷新后重试";
  if (status >= 500) return "服务器异常，请稍后重试";
  return text || "接口请求失败，请稍后重试";
}

function preserveQueueForAuthError(message = "登录过期，本地记录未丢失，重新登录后可继续同步") {
  state.api.token = "";
  state.api.expiresAt = "";
  state.apiOnline = false;
  state.dataSource = "demo";
  state.apiError = message;
  state.queue.forEach((item) => {
    if (item.status === "syncing") item.status = "retry";
    if (!["conflict", "failed"].includes(item.status)) item.message = message;
  });
  persist();
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${state.api.baseUrl.replace(/\/$/, "")}${path}`, {
    ...options,
    headers: { ...apiHeaders(), ...(options.headers || {}) },
  });
  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok || body?.success === false) {
    const code = body?.error?.code || "API_ERROR";
    const message = translateApiError(code, body?.error?.message, response.status);
    const error = new Error(message);
    error.status = response.status;
    error.code = code;
    error.details = body?.error?.details;
    error.rawMessage = body?.error?.message || "";
    error.userMessage = message;
    throw error;
  }
  return normalizeApiPayload(body);
}

async function apiList(path, query = {}) {
  const params = new URLSearchParams();
  Object.entries({ limit: 200, ...query }).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") params.set(key, value);
  });
  const suffix = params.toString() ? `?${params}` : "";
  const response = await apiWithSession(`${path}${suffix}`);
  return Array.isArray(response) ? response : [];
}

async function apiListOptional(path, query = {}) {
  try {
    return await apiList(path, query);
  } catch {
    return [];
  }
}

async function loadApiData() {
  state.loading = true;
  state.apiError = "";
  render();
  try {
    await ensureApiSession();
    const [workshops, teams, workers, processes, records, settings, backups, logs, reports, backupConfig] = await Promise.all([
      apiList("/api/workshops"),
      apiList("/api/teams"),
      apiList("/api/workers"),
      apiList("/api/processes"),
      apiList("/api/work-records"),
      apiListOptional("/api/settings"),
      apiListOptional("/api/backups"),
      apiListOptional("/api/audit-logs"),
      apiListOptional("/api/reports"),
      apiWithSession("/api/backups/config").catch(() => ({})),
    ]);
    state.data = normalizeApiDataSet({
      workshops,
      teams,
      workers,
      processes,
      records: records.map(normalizeApiRecord),
      settings,
      backups,
      logs,
      backupConfig,
    });
    state.reports = reports.map(normalizeReport);
    state.dataSource = "api";
    state.apiOnline = true;
    state.apiError = "";
    state.lastSyncAt = new Date().toLocaleString("zh-CN", { hour12: false });
    persist();
  } catch (error) {
    state.apiOnline = false;
    state.dataSource = "demo";
    state.apiError = error.message || "接口不可用，已切换为演示数据";
    if (isAuthError(error)) preserveQueueForAuthError();
    setToast(`接口不可用，已使用演示数据：${state.apiError}`, "warning");
  } finally {
    state.loading = false;
    render();
  }
}

async function ensureApiSession() {
  if (state.api.token && !state.apiSessionExpired) return state.api.token;
  const hint = API_LOGIN_HINTS[state.currentUser?.username] || API_LOGIN_HINTS.admin;
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(hint),
  });
  state.api.token = data.token;
  state.api.expiresAt = data.expiresAt || "";
  state.currentUser = normalizeApiUser(data.user);
  state.dataSource = "api";
  state.apiOnline = true;
  state.apiSessionExpired = false;
  state.apiError = "";
  persist();
  return state.api.token;
}

async function apiWithSession(path, options = {}) {
  try {
    await ensureApiSession();
    return await apiRequest(path, options);
  } catch (error) {
    if (isAuthError(error)) {
      state.api.token = "";
      state.api.expiresAt = "";
      state.apiSessionExpired = true;
      await ensureApiSession();
      return apiRequest(path, options);
    }
    throw error;
  }
}

async function enterWithAuthResult(result) {
  state.api.token = result.token;
  state.api.expiresAt = result.expiresAt || "";
  state.currentUser = normalizeApiUser(result.user);
  state.users = normalizeUsers([result.user]);
  state.page = defaultPageForUser(state.currentUser);
  state.dataSource = "api";
  state.apiOnline = true;
  state.apiError = "";
  state.loading = false;
  state.authMode = "login";
  persist();
  await loadApiData();
}

function toRegisterPayload(values) {
  const payload = {
    username: values.username,
    password: values.password,
    displayName: values.displayName,
    phone: values.phone,
    role: values.role,
  };
  if (["statistician", "workshop_manager"].includes(values.role)) {
    payload.workshopId = values.workshopId;
  }
  if (values.role === "team_leader") {
    payload.teamId = values.teamId;
    payload.workerId = values.workerId || undefined;
  }
  if (values.role === "worker") {
    payload.workerId = values.workerId;
  }
  return payload;
}

function setToast(message, tone = "success") {
  state.toast = { message, tone };
  render();
  window.clearTimeout(setToast.timer);
  setToast.timer = window.setTimeout(() => {
    state.toast = null;
    render();
  }, 2600);
}

function setLoading(value) {
  state.loading = value;
  render();
}

function setPage(page) {
  if (!canUse(page)) {
    const first = MENU.find((item) => item.roles.includes(currentRole()));
    state.page = first?.id || "dashboard";
  } else {
    state.page = page;
  }
  state.modal = null;
  state.drawer = null;
  state.selectedApproval.clear();
  render();
}

function render() {
  if (!state.currentUser) {
    app.innerHTML = renderLogin();
    return;
  }
  if (!canUse(state.page)) {
    const first = MENU.find((item) => item.roles.includes(currentRole()));
    state.page = first?.id || "dashboard";
  }
  app.innerHTML = isAdminConsole() ? renderAdminShell() : renderFieldShell();
}

function renderAdminShell() {
  return `
    <div class="app-shell admin-shell">
      ${renderSidebar()}
      <section class="workspace">
        ${renderTopbar()}
        <main class="page-stage">
          ${renderSourceBanner()}
          ${renderPage()}
        </main>
      </section>
      ${renderCommonOverlays()}
    </div>
  `;
}

function renderFieldShell() {
  return `
    <div class="app-shell field-shell">
      ${renderFieldHeader()}
      <main class="page-stage field-stage">
        ${renderFieldQuickStatus()}
        ${renderPage()}
      </main>
      ${renderMobileNav()}
      ${renderCommonOverlays()}
    </div>
  `;
}

function renderCommonOverlays() {
  return `
    ${state.toast ? `<div class="toast toast-${state.toast.tone}">${esc(state.toast.message)}</div>` : ""}
    ${state.modal ? renderModal() : ""}
    ${state.drawer ? renderDrawer() : ""}
  `;
}

function renderSourceBanner() {
  const isApi = state.dataSource === "api";
  const tone = state.loading ? "info" : isApi ? "success" : "warning";
  const title = state.loading ? "正在加载接口数据" : isApi ? "接口数据" : "演示数据";
  const detail = state.loading
    ? `连接 ${state.api.baseUrl}`
    : isApi
      ? `已连接 ${state.api.baseUrl}${state.lastSyncAt ? `，最近同步 ${state.lastSyncAt}` : ""}`
      : state.apiError || "当前未连接后端，页面使用浏览器本地演示数据。";
  return `
    <section class="source-banner source-${tone}">
      <div>
        <strong>${esc(title)}</strong>
        <span>${esc(detail)}</span>
      </div>
      <div class="source-actions">
        <button class="ghost" data-action="refresh-api" ${state.loading ? "disabled" : ""}>刷新接口</button>
        <button class="ghost" data-action="use-demo">演示模式</button>
      </div>
    </section>
  `;
}

function renderFieldHeader() {
  const page = MENU.find((item) => item.id === state.page);
  const sync = syncSummary();
  const net = networkCopy();
  return `
    <header class="field-header">
      <div class="field-identity">
        <div class="brand-mark">工</div>
        <div>
          <p>${esc(ROLE_LABELS[currentRole()])} · ${esc(state.currentUser.scope || "现场")}</p>
          <h1>${esc(page?.label || "工作台")}</h1>
        </div>
      </div>
      <div class="field-actions">
        <button class="icon-btn" data-action="cycle-network" title="网络状态">${state.networkMode === "offline" ? "⊘" : state.networkMode === "weak" ? "◌" : "◉"}</button>
        <button class="ghost" data-action="sync-now">同步 ${sync.pending}</button>
        <button class="icon-btn" data-action="logout" title="退出">↗</button>
      </div>
      <div class="field-netline">
        ${tag(net.title, net.tone)}
        <span>${state.dataSource === "api" ? `接口在线 · ${state.api.baseUrl}` : "演示数据 · 可切换接口测试"}</span>
      </div>
    </header>
  `;
}

function renderFieldQuickStatus() {
  const sync = syncSummary();
  const records = scopeRecords();
  const pending = records.filter((row) => ["team_pending", "supervisor_pending", "change_pending", "delete_pending"].includes(row.status)).length;
  const todayCount = records.filter((row) => row.date === today()).length;
  return `
    <section class="field-quick">
      <div><span>今日</span><strong>${todayCount}</strong></div>
      <div><span>待办</span><strong>${pending}</strong></div>
      <div><span>待同步</span><strong>${sync.pending}</strong></div>
    </section>
  `;
}

function renderLogin() {
  const isRegister = state.authMode === "register";

  return `
    <main class="login-page">
      <section class="login-panel">
        <div class="login-brand">
          <div class="brand-mark">工</div>
          <div>
            <p>生产厂本地内网系统</p>
            <h1>工人工作量统计</h1>
          </div>
        </div>
        <div class="auth-tabs">
          <button class="${!isRegister ? "active" : ""}" data-action="auth-mode" data-mode="login">登录</button>
          <button class="${isRegister ? "active" : ""}" data-action="auth-mode" data-mode="register">注册</button>
        </div>
        ${isRegister ? renderRegisterForm() : renderLoginForm()}
        <div class="login-footnote">管理员使用电脑端后台；生产厂长、统计人员、车间主管、班组长、一线工人登录后进入手机 Web 工作台。</div>
      </section>
    </main>
  `;
}

function renderLoginForm() {
  return `
    <form class="login-form" data-action="login">
      <label>
        <span>账号</span>
        <input name="username" autocomplete="username" placeholder="请输入账号" />
      </label>
      <label>
        <span>密码</span>
        <input name="password" type="password" autocomplete="current-password" placeholder="请输入密码" />
      </label>
      <label>
        <span>API 地址</span>
        <input name="apiBaseUrl" value="${esc(state.api.baseUrl)}" placeholder="http://127.0.0.1:3001" />
      </label>
      <div class="form-error" data-login-error></div>
      <button class="primary wide" type="submit">登录系统</button>
    </form>
  `;
}

function renderRegisterForm() {
  const options = state.registerOptions || fallbackRegisterOptions();
  const roleOptions = options.roles.map((item) => `<option value="${esc(item.value)}">${esc(item.label)}</option>`).join("");
  const workshopOptions = options.workshops.map((item) => `<option value="${esc(item.id)}">${esc(item.code)} ${esc(item.name)}</option>`).join("");
  const teamOptions = options.teams.map((item) => `<option value="${esc(item.id)}" data-workshop-id="${esc(item.workshopId)}">${esc(item.code)} ${esc(item.name)}</option>`).join("");
  const workerOptions = options.workers.map((item) => `<option value="${esc(item.id)}" data-workshop-id="${esc(item.workshopId)}" data-team-id="${esc(item.teamId)}">${esc(item.code)} ${esc(item.name)}</option>`).join("");
  return `
    <form class="login-form register-form" data-action="register">
      <div class="form-grid auth-form-grid">
        <label>
          <span>账号</span>
          <input name="username" autocomplete="username" placeholder="字母、数字、下划线" required />
        </label>
        <label>
          <span>姓名</span>
          <input name="displayName" autocomplete="name" placeholder="请输入真实姓名" required />
        </label>
        <label>
          <span>密码</span>
          <input name="password" type="password" autocomplete="new-password" placeholder="至少 6 位" required />
        </label>
        <label>
          <span>确认密码</span>
          <input name="password2" type="password" autocomplete="new-password" placeholder="再次输入密码" required />
        </label>
        <label>
          <span>身份类别</span>
          <select name="role" data-register-role>${roleOptions}</select>
        </label>
        <label>
          <span>手机号</span>
          <input name="phone" autocomplete="tel" placeholder="选填" />
        </label>
        <label data-register-scope="workshop">
          <span>所属车间</span>
          <select name="workshopId">${workshopOptions}</select>
        </label>
        <label data-register-scope="team">
          <span>所属班组</span>
          <select name="teamId">${teamOptions}</select>
        </label>
        <label data-register-scope="worker" class="span-2">
          <span>绑定工人</span>
          <select name="workerId">${workerOptions}</select>
        </label>
      </div>
      <label>
        <span>API 地址</span>
        <input name="apiBaseUrl" value="${esc(state.api.baseUrl)}" placeholder="http://127.0.0.1:3001" />
      </label>
      <div class="form-error" data-register-error></div>
      <button class="primary wide" type="submit">注册并进入系统</button>
    </form>
  `;
}

function renderSidebar() {
  const sync = syncSummary();
  const items = MENU
    .filter((item) => item.roles.includes(currentRole()))
    .map((item) => `
      <button class="nav-item ${state.page === item.id ? "active" : ""}" data-action="go" data-page="${item.id}" title="${esc(item.label)}">
        <span class="nav-icon">${item.icon}</span>
        <span>${esc(item.label)}</span>
      </button>
    `).join("");

  return `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-mark">工</div>
        <div>
          <strong>工量统计</strong>
          <span>SC-DJP</span>
        </div>
      </div>
      <nav>${items}</nav>
      <div class="sync-card">
        <span class="sync-dot ${state.networkMode === "offline" ? "offline" : state.networkMode === "weak" ? "weak" : "online"}"></span>
        <div>
          <strong>${networkCopy().title}</strong>
          <p>${sync.pending ? `${sync.pending} 条待同步` : "数据同步正常"}</p>
        </div>
      </div>
    </aside>
  `;
}

function renderTopbar() {
  const page = MENU.find((item) => item.id === state.page);
  const sync = syncSummary();
  return `
    <header class="topbar">
      <div>
        <p class="eyebrow">${esc(ROLE_LABELS[currentRole()])} · ${esc(state.currentUser.scope || "全厂")}</p>
        <h1>${esc(page?.label || "首页")}</h1>
      </div>
      <div class="top-actions">
        <button class="icon-btn" data-action="cycle-network" title="在线/弱网/无网切换">${state.networkMode === "offline" ? "⊘" : state.networkMode === "weak" ? "◌" : "◉"}</button>
        <button class="ghost" data-action="sync-now">同步 ${sync.pending}</button>
        <button class="ghost user-chip" data-action="open-modal" data-modal="profile">${esc(state.currentUser.name)}</button>
        <button class="icon-btn" data-action="logout" title="退出登录">↗</button>
      </div>
    </header>
  `;
}

function renderMobileNav() {
  const items = menuItemsForCurrentUser()
    .map((item) => `
      <button class="${state.page === item.id ? "active" : ""}" data-action="go" data-page="${item.id}">
        <span>${item.icon}</span>
        ${esc(item.label)}
      </button>
    `).join("");
  return `<nav class="mobile-nav">${items}</nav>`;
}

function renderPage() {
  const map = {
    dashboard: renderDashboard,
    master: renderMasterData,
    entry: renderEntry,
    approval: renderApproval,
    query: renderQuery,
    stats: renderStats,
    salary: renderSalary,
    reports: renderReports,
    permissions: renderPermissions,
    settings: renderSettings,
  };
  return (map[state.page] || renderDashboard)();
}

function renderDashboard() {
  const records = scopeRecords();
  const todayRecords = records.filter((row) => row.date === today());
  const pending = records.filter((row) => ["team_pending", "supervisor_pending", "change_pending", "delete_pending"].includes(row.status));
  const rejected = records.filter((row) => row.status.includes("rejected"));
  const effective = records.filter((row) => row.status === "effective");
  const totalQty = effective.reduce((sum, row) => sum + Number(row.qualifiedQty || row.completedQty || 0), 0);
  const wage = effective.reduce((sum, row) => sum + Number(row.wage || 0), 0);
  const abnormal = records.filter((row) => row.isBackfilled || row.unqualifiedQty / Math.max(row.completedQty || 1, 1) > 0.08 || row.status.includes("rejected"));
  const stats = [
    { label: "今日录入", value: todayRecords.length, helper: "含移动端与班组代录", tone: "info" },
    { label: "待办审核", value: pending.length, helper: "按角色数据范围显示", tone: "warning" },
    { label: "生效产量", value: totalQty.toLocaleString("zh-CN"), helper: `工资 ${money(wage)}`, tone: "success" },
    { label: "异常提醒", value: abnormal.length, helper: "补录、驳回、不良率高", tone: "danger" },
  ];
  const workshopRows = state.data.workshops.map((workshop) => {
    const rows = records.filter((row) => row.workshopId === workshop.id);
    const done = rows.filter((row) => row.status === "effective");
    const qty = done.reduce((sum, row) => sum + Number(row.qualifiedQty || row.completedQty || 0), 0);
    const rejectCount = rows.filter((row) => row.status.includes("rejected")).length;
    return `
      <tr>
        <td>${esc(workshop.name)}</td>
        <td>${rows.length}</td>
        <td>${qty.toLocaleString("zh-CN")}</td>
        <td>${rows.filter((row) => row.status.includes("pending")).length}</td>
        <td>${rejectCount ? tag(`${rejectCount} 条`, "danger") : tag("正常", "success")}</td>
      </tr>
    `;
  }).join("");
  const todoRows = pending.slice(0, 6).map((row) => `
    <button class="todo-row" data-action="go-record" data-page="approval" data-id="${row.id}">
      <span>${statusTag(row.status)}</span>
      <strong>${esc(workerName(row.workerId))} · ${esc(WORK_TYPE_LABELS[row.type])}</strong>
      <small>${esc(row.date)} ${esc(row.shift)} · ${esc(row.remark)}</small>
    </button>
  `).join("") || `<div class="empty-mini">当前没有待办</div>`;

  return `
    <section class="dashboard-grid">
      <div class="kpi-strip">
        ${stats.map((item) => `
          <article class="kpi-card ${item.tone}">
            <span>${esc(item.label)}</span>
            <strong>${esc(item.value)}</strong>
            <p>${esc(item.helper)}</p>
          </article>
        `).join("")}
      </div>
      <section class="panel hero-panel">
        <div class="section-title">
          <p>现场节奏</p>
          <h2>今日工作量闭环</h2>
        </div>
        <div class="flow-line">
          ${["录入", "班组长初审", "车间主管终审", "生效统计", "报表归档"].map((label, index) => `
            <div class="flow-step ${index < 2 ? "done" : index === 2 ? "current" : ""}">
              <span>${index + 1}</span>
              <strong>${label}</strong>
            </div>
          `).join("")}
        </div>
        <div class="hero-actions">
          ${canUse("entry") ? `<button class="primary" data-action="go" data-page="entry">新增工作量</button>` : ""}
          ${canUse("approval") ? `<button class="secondary" data-action="go" data-page="approval">处理审核</button>` : ""}
          <button class="ghost" data-action="go" data-page="reports">生成报表</button>
        </div>
      </section>
      <section class="panel todo-panel">
        <div class="section-title compact">
          <p>待办</p>
          <h2>按权限过滤</h2>
        </div>
        <div class="todo-list">${todoRows}</div>
      </section>
      <section class="panel table-panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>车间汇总</p>
            <h2>实时概览</h2>
          </div>
          <button class="ghost" data-action="export" data-kind="dashboard">导出</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>车间</th><th>记录</th><th>生效产量</th><th>待审</th><th>异常</th></tr></thead>
            <tbody>${workshopRows}</tbody>
          </table>
        </div>
      </section>
      <section class="panel alert-panel">
        <div class="section-title compact">
          <p>风险提示</p>
          <h2>异常数据与备份</h2>
        </div>
        <div class="alert-list">
          ${abnormal.slice(0, 4).map((row) => `
            <button class="alert-item" data-action="open-drawer" data-drawer="trace" data-id="${row.id}">
              <span>${row.isBackfilled ? "补" : row.status.includes("rejected") ? "驳" : "异"}</span>
              <div>
                <strong>${esc(workerName(row.workerId))} ${esc(processName(row.processId))}</strong>
                <p>${esc(row.date)} · ${statusTag(row.status)}</p>
              </div>
            </button>
          `).join("") || `<div class="empty-mini">暂无异常记录</div>`}
          <button class="alert-item" data-action="go" data-page="settings">
            <span>备</span>
            <div>
              <strong>最近备份：${esc(state.data.backups[0]?.status || "-")}</strong>
              <p>${esc(state.data.backups[0]?.message || "无备份记录")}</p>
            </div>
          </button>
        </div>
      </section>
    </section>
  `;
}

function renderMasterData() {
  const tabs = [
    ["workers", "工人档案"],
    ["workshops", "车间"],
    ["teams", "班组"],
    ["processes", "工序"],
  ];
  return `
    <section class="stack">
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>基础资料</p>
            <h2>编码唯一、状态可控、导入导出齐全</h2>
          </div>
          <div class="toolbar">
            <button class="ghost" data-action="import-template">导入模板</button>
            <button class="ghost" data-action="export" data-kind="master">导出 Excel</button>
            ${canWriteMaster() ? `<button class="primary" data-action="open-modal" data-modal="master-form">新增</button>` : ""}
          </div>
        </div>
        <div class="tabs">
          ${tabs.map(([id, label]) => `<button class="${state.masterTab === id ? "active" : ""}" data-action="master-tab" data-tab="${id}">${label}</button>`).join("")}
        </div>
        ${renderMasterFilters()}
        ${renderMasterTable()}
      </div>
    </section>
  `;
}

function renderMasterFilters() {
  const filter = state.filters.master || {};
  return `
    <form class="filter-bar" data-action="master-filter">
      <label><span>关键字</span><input name="keyword" value="${esc(filter.keyword || "")}" placeholder="编号 / 名称 / 负责人" /></label>
      <label><span>状态</span><select name="status">
        ${["", "正常", "启用", "停用", "离职", "禁用"].map((item) => `<option value="${esc(item)}" ${filter.status === item ? "selected" : ""}>${item || "全部"}</option>`).join("")}
      </select></label>
      <button class="secondary" type="submit">筛选</button>
      <button class="ghost" type="button" data-action="clear-filter" data-filter="master">重置</button>
    </form>
  `;
}

function renderMasterTable() {
  const filter = state.filters.master || {};
  const keyword = (filter.keyword || "").trim().toLowerCase();
  const status = filter.status || "";
  const tab = state.masterTab;
  const data = state.data[tab].filter((item) => {
    const haystack = JSON.stringify(item).toLowerCase();
    const itemStatus = item.status || "";
    return (!keyword || haystack.includes(keyword)) && (!status || itemStatus === status);
  });

  if (tab === "workers") {
    return table([
      "编号", "姓名", "车间", "班组", "岗位", "工资方式", "状态", "操作",
    ], data.map((item) => `
      <tr>
        <td>${esc(item.code)}</td>
        <td><strong>${esc(item.name)}</strong><small>${esc(item.phone)}</small></td>
        <td>${esc(workshopName(item.workshopId))}</td>
        <td>${esc(teamName(item.teamId))}</td>
        <td>${esc(item.position)}</td>
        <td>${esc(item.wageType)}<small>${money(item.hourlyRate)}/h</small></td>
        <td>${tag(item.status, item.status === "正常" ? "success" : "muted")}</td>
        <td>${masterActions("workers", item.id)}</td>
      </tr>
    `).join(""));
  }
  if (tab === "workshops") {
    return table(["编号", "车间", "负责人", "电话", "状态", "描述", "操作"], data.map((item) => `
      <tr>
        <td>${esc(item.code)}</td>
        <td><strong>${esc(item.name)}</strong></td>
        <td>${esc(item.manager)}</td>
        <td>${esc(item.phone)}</td>
        <td>${tag(item.status, item.status === "启用" ? "success" : "muted")}</td>
        <td>${esc(item.description)}</td>
        <td>${masterActions("workshops", item.id)}</td>
      </tr>
    `).join(""));
  }
  if (tab === "teams") {
    return table(["编号", "班组", "车间", "班组长", "人数", "状态", "操作"], data.map((item) => `
      <tr>
        <td>${esc(item.code)}</td>
        <td><strong>${esc(item.name)}</strong><small>${esc(item.description)}</small></td>
        <td>${esc(workshopName(item.workshopId))}</td>
        <td>${esc(workerName(item.leaderWorkerId))}</td>
        <td>${esc(item.memberCount)}</td>
        <td>${tag(item.status, item.status === "启用" ? "success" : "muted")}</td>
        <td>${masterActions("teams", item.id)}</td>
      </tr>
    `).join(""));
  }
  return table(["编号", "工序", "车间", "单价", "标准工时", "状态", "操作"], data.map((item) => `
    <tr>
      <td>${esc(item.code)}</td>
      <td><strong>${esc(item.name)}</strong><small>${esc(item.description)}</small></td>
      <td>${esc(item.workshopIds.map(workshopName).join("、"))}</td>
      <td>${money(item.pieceUnitPrice)}</td>
      <td>${esc(item.standardHours)} h</td>
      <td>${tag(item.status, item.status === "启用" ? "success" : "muted")}</td>
      <td>${masterActions("processes", item.id)}</td>
    </tr>
  `).join(""));
}

function masterActions(kind, id) {
  const view = `<button class="text-btn" data-action="open-modal" data-modal="master-form" data-kind="${kind}" data-id="${id}">查看</button>`;
  if (!canWriteMaster()) return view;
  return `
    <button class="text-btn" data-action="open-modal" data-modal="master-form" data-kind="${kind}" data-id="${id}">编辑</button>
    <button class="text-btn danger" data-action="confirm-delete-master" data-kind="${kind}" data-id="${id}">删除</button>
  `;
}

function renderEntry() {
  const user = state.currentUser;
  const ownWorker = user.workerId ? byId("workers", user.workerId) : null;
  const sync = syncSummary();
  const net = networkCopy();
  const workers = state.data.workers.filter((worker) => {
    if (user.role === "worker") return worker.id === user.workerId;
    if (user.role === "team_leader") return worker.teamId === user.teamId;
    if (user.role === "workshop_manager") return worker.workshopId === user.workshopId;
    return true;
  });
  const recent = scopeRecords().filter((row) => row.submitterId === user.id || (user.workerId && row.workerId === user.workerId)).slice(0, 8);
  const queueItems = state.queue.slice(0, 6).map(renderSyncQueueItem).join("");
  return `
    <section class="entry-layout">
      <form class="panel entry-form" data-action="submit-record">
        <div class="panel-head">
          <div class="section-title compact">
            <p>${user.role === "worker" ? "极简报工" : "工作量录入"}</p>
            <h2>${net.title}，${net.detail}</h2>
          </div>
          <div>${tag(net.title, net.tone)}</div>
        </div>
        <div class="scan-strip">
          <input name="scanCode" placeholder="扫描或输入二维码，例如 WORKER=0101001;PROCESS=P-102;SHIFT=白班" />
          <button class="secondary" type="button" data-action="scan-order">扫码带出</button>
        </div>
        <div class="mobile-entry-brief">
          <div>${syncStatusTag("pending")}<strong>${sync.pending}</strong><span>待同步</span></div>
          <div>${syncStatusTag("success")}<strong>${sync.success}</strong><span>已成功</span></div>
          <div>${syncStatusTag(sync.failed ? "failed" : "success")}<strong>${sync.failed}</strong><span>需处理</span></div>
        </div>
        <div class="segmented" data-segment="workType">
          ${Object.entries(WORK_TYPE_LABELS).map(([id, label], index) => `<label><input type="radio" name="type" value="${id}" ${index === 0 ? "checked" : ""} /> <span>${label}</span></label>`).join("")}
        </div>
        <div class="form-grid">
          <label><span>工人</span><select name="workerId" required>${workers.map((worker) => `<option value="${worker.id}" ${ownWorker?.id === worker.id ? "selected" : ""}>${esc(worker.code)} ${esc(worker.name)}</option>`).join("")}</select></label>
          <label><span>日期</span><input name="date" type="date" value="${today()}" required /></label>
          <label><span>班次</span><select name="shift"><option>白班</option><option>晚班</option><option>夜班</option></select></label>
          <label><span>工序</span><select name="processId" required>${state.data.processes.filter((item) => item.status === "启用").map((item) => `<option value="${item.id}">${esc(item.code)} ${esc(item.name)}</option>`).join("")}</select></label>
          <label data-field="completedQty"><span>完成数量</span><input name="completedQty" type="number" min="1" step="1" value="100" /></label>
          <label data-field="qualifiedQty"><span>合格数量</span><input name="qualifiedQty" type="number" min="0" step="1" value="98" /></label>
          <label data-field="workHours"><span>工作时长</span><input name="workHours" type="number" min="0.5" step="0.5" value="8" /></label>
          <label><span>补录</span><select name="isBackfilled"><option value="false">否</option><option value="true">是</option></select></label>
          <label class="span-2"><span>补录原因 / 工作内容</span><input name="backfillReason" placeholder="超过 3 天补录将进入更高层级审核" /></label>
          <label class="span-2"><span>备注</span><textarea name="remark" placeholder="质量异常、返工原因、停工原因等"></textarea></label>
        </div>
        <div class="calc-card">
          <div><span>不合格数量</span><strong data-calc="badQty">2</strong></div>
          <div><span>预计工资</span><strong data-calc="wage">¥117.60</strong></div>
          <div><span>状态</span><strong>待班组长审核</strong></div>
        </div>
        <div class="form-error" data-entry-error></div>
        <div class="form-actions">
          <button class="ghost" type="button" data-action="save-draft">保存草稿</button>
          <button class="primary" type="submit">提交审核</button>
        </div>
      </form>
      <aside class="panel">
        <div class="section-title compact">
          <p>移动端状态</p>
          <h2>扫码、离线、同步</h2>
        </div>
        <div class="mobile-status">
          <div><span class="sync-dot ${state.networkMode === "offline" ? "offline" : state.networkMode === "weak" ? "weak" : "online"}"></span><strong>${net.title}</strong><p>${sync.pending} 条待同步，${sync.failed} 条异常</p></div>
          <button class="secondary" data-action="cycle-network">切换网络</button>
          <button class="ghost" data-action="sync-now">立即同步</button>
        </div>
        <div class="section-title compact inner-title">
          <p>待同步列表</p>
          <h2>成功、失败、冲突可追踪</h2>
        </div>
        <div class="sync-queue">
          ${queueItems || `<div class="empty-mini">暂无待同步记录</div>`}
        </div>
        <div class="section-title compact inner-title">
          <p>最近记录</p>
          <h2>未审核可改删，生效走申请</h2>
        </div>
        <div class="record-cards">
          ${recent.map(renderRecordCard).join("") || `<div class="empty-mini">暂无录入记录</div>`}
        </div>
      </aside>
    </section>
  `;
}

function renderRecordCard(row) {
  return `
    <article class="record-card">
      <div>
        <strong>${esc(workerName(row.workerId))} · ${esc(WORK_TYPE_LABELS[row.type])}</strong>
        <p>${esc(row.date)} ${esc(row.shift)} · ${esc(processName(row.processId))}</p>
      </div>
      <div class="record-tags">${statusTag(row.status)} ${syncStatusTag(row.syncStatus)}</div>
      <dl>
        <div><dt>数量</dt><dd>${esc(row.qualifiedQty || row.completedQty || "-")}</dd></div>
        <div><dt>工时</dt><dd>${esc(row.workHours || "-")}</dd></div>
        <div><dt>工资</dt><dd>${money(row.wage)}</dd></div>
      </dl>
      <div class="card-actions">
        <button class="text-btn" data-action="open-drawer" data-drawer="trace" data-id="${row.id}">追溯</button>
        ${["draft", "team_pending", "team_rejected", "supervisor_rejected"].includes(row.status) ? `<button class="text-btn" data-action="edit-record" data-id="${row.id}">修改</button><button class="text-btn danger" data-action="delete-record" data-id="${row.id}">删除</button>` : `<button class="text-btn" data-action="request-change" data-id="${row.id}">变更申请</button>`}
      </div>
    </article>
  `;
}

function renderSyncQueueItem(item) {
  const row = state.data.records.find((recordItem) => recordItem.id === item.id);
  if (!row) return "";
  return `
    <article class="sync-queue-item">
      <div>
        <strong>${esc(workerName(row.workerId))} · ${esc(processName(row.processId))}</strong>
        <p>${esc(row.date)} ${esc(row.shift)} · ${esc(item.message || "等待联网同步")}</p>
      </div>
      <div class="queue-actions">
        ${syncStatusTag(item.status)}
        ${item.status === "conflict" ? `<button class="text-btn" data-action="open-conflict" data-id="${esc(item.id)}">处理</button>` : ""}
      </div>
    </article>
  `;
}

function renderApproval() {
  const filter = state.filters.approval || {};
  const rows = scopeRecords()
    .filter((row) => canApproveRecord(row) || ["system_admin", "factory_director"].includes(currentRole()))
    .filter((row) => {
      const statusOk = !filter.status || row.status === filter.status;
      const workerOk = !filter.keyword || workerName(row.workerId).includes(filter.keyword) || row.recordNo.includes(filter.keyword);
      return statusOk && workerOk;
    });
  const approvable = rows.filter(canApproveRecord);
  const teamRows = rows.filter((row) => row.status === "team_pending");
  const workshopRows = rows.filter((row) => ["supervisor_pending", "change_pending", "delete_pending"].includes(row.status));
  return `
    <section class="stack">
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>两级审核</p>
            <h2>批量通过无异常记录，驳回必须填写原因</h2>
          </div>
          <div class="toolbar">
            <button class="secondary" data-action="batch-approve" ${approvable.length ? "" : "disabled"}>批量通过</button>
            <button class="ghost" data-action="export" data-kind="approval">导出列表</button>
          </div>
        </div>
        <form class="filter-bar" data-action="approval-filter">
          <label><span>关键字</span><input name="keyword" value="${esc(filter.keyword || "")}" placeholder="工人 / 单号" /></label>
          <label><span>状态</span><select name="status">
            ${["", "team_pending", "supervisor_pending", "change_pending", "delete_pending"].map((status) => `<option value="${status}" ${filter.status === status ? "selected" : ""}>${status ? STATUS_LABELS[status] : "全部"}</option>`).join("")}
          </select></label>
          <button class="secondary" type="submit">筛选</button>
          <button class="ghost" type="button" data-action="clear-filter" data-filter="approval">重置</button>
        </form>
        <div class="approval-list">
          ${rows.map(renderApprovalRow).join("") || `<div class="empty-state">当前角色没有待审核数据</div>`}
        </div>
      </div>
      <div class="approval-split">
        <div class="panel">
          <div class="panel-head">
            <div class="section-title compact">
              <p>班组长待审核</p>
              <h2>仅本班组初审记录，异常需逐条处理</h2>
            </div>
            ${tag(`${teamRows.length} 条`, teamRows.length ? "warning" : "muted")}
          </div>
          <div class="mini-queue">
            ${teamRows.map(renderAuditQueueItem).join("") || `<div class="empty-mini">暂无班组长待审核</div>`}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <div class="section-title compact">
              <p>车间主管终审</p>
              <h2>终审通过后进入统计和工资快照</h2>
            </div>
            ${tag(`${workshopRows.length} 条`, workshopRows.length ? "info" : "muted")}
          </div>
          <div class="mini-queue">
            ${workshopRows.map(renderAuditQueueItem).join("") || `<div class="empty-mini">暂无车间主管终审</div>`}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderAuditQueueItem(row) {
  const badRate = row.completedQty ? round((row.unqualifiedQty / row.completedQty) * 100) : 0;
  const flags = [
    row.isBackfilled ? "补录" : "",
    badRate > 8 ? `不良率 ${badRate}%` : "",
    row.status === "delete_pending" ? "删除申请" : "",
    row.status === "change_pending" ? "修改申请" : "",
  ].filter(Boolean);
  return `
    <button class="queue-item" data-action="open-drawer" data-drawer="trace" data-id="${row.id}">
      <span>${statusTag(row.status)}</span>
      <strong>${esc(workerName(row.workerId))} · ${esc(processName(row.processId))}</strong>
      <small>${esc(row.date)} ${esc(row.shift)} · ${money(row.wage)}</small>
      <em>${flags.length ? flags.map((item) => esc(item)).join(" / ") : "无异常标记"}</em>
    </button>
  `;
}

function renderApprovalRow(row) {
  const badRate = row.completedQty ? round((row.unqualifiedQty / row.completedQty) * 100) : 0;
  const warnings = [
    row.isBackfilled ? tag("补录", "warning") : "",
    badRate > 8 ? tag(`不良率 ${badRate}%`, "danger") : "",
    row.status === "delete_pending" ? tag("删除申请", "danger") : "",
  ].filter(Boolean).join("");
  return `
    <article class="approval-row">
      <label class="select-box">
        <input type="checkbox" data-action="toggle-approval" data-id="${row.id}" ${state.selectedApproval.has(row.id) ? "checked" : ""} ${canApproveRecord(row) ? "" : "disabled"} />
      </label>
      <div class="approval-main">
        <div class="approval-title">
          <strong>${esc(workerName(row.workerId))} · ${esc(processName(row.processId))}</strong>
          ${statusTag(row.status)} ${warnings}
        </div>
        <p>${esc(row.recordNo)} · ${esc(workshopName(row.workshopId))}/${esc(teamName(row.teamId))} · ${esc(row.date)} ${esc(row.shift)}</p>
        <dl>
          <div><dt>完成</dt><dd>${esc(row.completedQty || "-")}</dd></div>
          <div><dt>合格</dt><dd>${esc(row.qualifiedQty || "-")}</dd></div>
          <div><dt>工时</dt><dd>${esc(row.workHours || "-")}</dd></div>
          <div><dt>工资</dt><dd>${money(row.wage)}</dd></div>
        </dl>
      </div>
      <div class="approval-actions">
        <button class="ghost" data-action="open-drawer" data-drawer="trace" data-id="${row.id}">追溯</button>
        <button class="secondary" data-action="approve-one" data-id="${row.id}" ${canApproveRecord(row) ? "" : "disabled"}>通过</button>
        <button class="danger-btn" data-action="open-modal" data-modal="reject-record" data-id="${row.id}" ${canApproveRecord(row) ? "" : "disabled"}>驳回</button>
      </div>
    </article>
  `;
}

function renderQuery() {
  const filter = state.filters.query || {};
  const rows = queryRecords();
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  state.queryPage = Math.min(state.queryPage, totalPages);
  const visible = rows.slice((state.queryPage - 1) * pageSize, state.queryPage * pageSize);
  return `
    <section class="stack">
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>查询追溯</p>
            <h2>多条件组合、分页排序、结果导出打印</h2>
          </div>
          <div class="toolbar">
            <button class="ghost" data-action="export" data-kind="query">导出 Excel</button>
            <button class="ghost" data-action="print">打印</button>
          </div>
        </div>
        <form class="filter-bar wide" data-action="query-filter">
          <label><span>关键字</span><input name="keyword" value="${esc(filter.keyword || "")}" placeholder="单号 / 工人 / 工序" /></label>
          <label><span>车间</span><select name="workshopId"><option value="">全部</option>${state.data.workshops.map((item) => `<option value="${item.id}" ${filter.workshopId === item.id ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select></label>
          <label><span>类型</span><select name="type"><option value="">全部</option>${Object.entries(WORK_TYPE_LABELS).map(([id, label]) => `<option value="${id}" ${filter.type === id ? "selected" : ""}>${label}</option>`).join("")}</select></label>
          <label><span>状态</span><select name="status"><option value="">全部</option>${Object.entries(STATUS_LABELS).map(([id, label]) => `<option value="${id}" ${filter.status === id ? "selected" : ""}>${label}</option>`).join("")}</select></label>
          <label><span>起始</span><input name="from" type="date" value="${esc(filter.from || "")}" /></label>
          <label><span>结束</span><input name="to" type="date" value="${esc(filter.to || "")}" /></label>
          <label><span>排序</span><select name="sort">
            <option value="date_desc" ${state.querySort === "date_desc" ? "selected" : ""}>日期倒序</option>
            <option value="date_asc" ${state.querySort === "date_asc" ? "selected" : ""}>日期正序</option>
            <option value="wage_desc" ${state.querySort === "wage_desc" ? "selected" : ""}>工资高到低</option>
          </select></label>
          <button class="secondary" type="submit">查询</button>
          <button class="ghost" type="button" data-action="clear-filter" data-filter="query">重置</button>
        </form>
        ${table(["单号", "工人", "组织", "类型", "日期", "数量/工时", "工资", "状态", "操作"], visible.map((row) => `
          <tr>
            <td>${esc(row.recordNo)}</td>
            <td><strong>${esc(workerName(row.workerId))}</strong><small>${esc(byId("workers", row.workerId)?.code || "")}</small></td>
            <td>${esc(workshopName(row.workshopId))}<small>${esc(teamName(row.teamId))}</small></td>
            <td>${tag(WORK_TYPE_LABELS[row.type], "info")}</td>
            <td>${esc(row.date)}<small>${esc(row.shift)}</small></td>
            <td>${esc(row.qualifiedQty || row.completedQty || row.workHours || "-")}</td>
            <td>${money(row.wage)}</td>
            <td>${statusTag(row.status)}</td>
            <td><button class="text-btn" data-action="open-drawer" data-drawer="trace" data-id="${row.id}">追溯</button></td>
          </tr>
        `).join(""))}
        <div class="pagination">
          <button class="ghost" data-action="query-page" data-dir="-1" ${state.queryPage <= 1 ? "disabled" : ""}>上一页</button>
          <span>第 ${state.queryPage} / ${totalPages} 页，共 ${rows.length} 条</span>
          <button class="ghost" data-action="query-page" data-dir="1" ${state.queryPage >= totalPages ? "disabled" : ""}>下一页</button>
        </div>
      </div>
    </section>
  `;
}

function queryRecords() {
  const filter = state.filters.query || {};
  let rows = scopeRecords();
  rows = rows.filter((row) => {
    const keyword = (filter.keyword || "").trim();
    const text = `${row.recordNo}${workerName(row.workerId)}${processName(row.processId)}`;
    return (!keyword || text.includes(keyword))
      && (!filter.workshopId || row.workshopId === filter.workshopId)
      && (!filter.type || row.type === filter.type)
      && (!filter.status || row.status === filter.status)
      && (!filter.from || row.date >= filter.from)
      && (!filter.to || row.date <= filter.to);
  });
  rows.sort((a, b) => {
    if (state.querySort === "date_asc") return a.date.localeCompare(b.date);
    if (state.querySort === "wage_desc") return b.wage - a.wage;
    return b.date.localeCompare(a.date);
  });
  return rows;
}

function renderStats() {
  const rows = scopeRecords().filter((row) => row.status === "effective");
  const totals = aggregateStats(rows);
  const maxQty = Math.max(...totals.byWorkshop.map((item) => item.qty), 1);
  const maxWorker = Math.max(...totals.byWorker.map((item) => item.qty), 1);
  return `
    <section class="analytics-grid">
      <div class="panel analytics-main">
        <div class="panel-head">
          <div class="section-title compact">
            <p>汇总统计</p>
            <h2>日周月与自定义周期口径：${esc(state.data.settings.weekRule)}</h2>
          </div>
          <button class="ghost" data-action="export" data-kind="stats">导出分析</button>
        </div>
        <div class="metric-grid">
          <div><span>生效记录</span><strong>${rows.length}</strong></div>
          <div><span>合格产量</span><strong>${totals.qty.toLocaleString("zh-CN")}</strong></div>
          <div><span>总工时</span><strong>${totals.hours}</strong></div>
          <div><span>工资支出</span><strong>${money(totals.wage)}</strong></div>
        </div>
        <div class="bar-section">
          <h3>车间维度汇总</h3>
          ${totals.byWorkshop.map((item) => `
            <div class="bar-row">
              <span>${esc(item.name)}</span>
              <div class="bar-track"><i style="width:${Math.max(4, (item.qty / maxQty) * 100)}%"></i></div>
              <strong>${item.qty}</strong>
            </div>
          `).join("")}
        </div>
        <div class="trend-card">
          <h3>近七日趋势</h3>
          <div class="trend-bars">
            ${["05-07", "05-08", "05-09", "05-10", "05-11", "05-12", "05-13"].map((day, index) => `<span style="height:${35 + index * 8}%"><em>${day}</em></span>`).join("")}
          </div>
        </div>
      </div>
      <aside class="panel">
        <div class="section-title compact">
          <p>效率排名</p>
          <h2>工人 / 班组 / 工序</h2>
        </div>
        <div class="rank-list">
          ${totals.byWorker.slice(0, 6).map((item, index) => `
            <div class="rank-item">
              <span>${index + 1}</span>
              <div><strong>${esc(item.name)}</strong><p>${esc(item.team)} · 合格 ${item.qty}</p></div>
              <i style="width:${Math.max(8, (item.qty / maxWorker) * 100)}%"></i>
            </div>
          `).join("") || `<div class="empty-mini">暂无生效数据</div>`}
        </div>
        <div class="quality-box">
          <strong>不合格率</strong>
          <span>${totals.badRate}%</span>
          <p>按工序、班组、工人可继续下钻，OEE 指标预留二期入口。</p>
        </div>
      </aside>
    </section>
  `;
}

function aggregateStats(rows) {
  const qty = rows.reduce((sum, row) => sum + Number(row.qualifiedQty || row.completedQty || 0), 0);
  const bad = rows.reduce((sum, row) => sum + Number(row.unqualifiedQty || 0), 0);
  const hours = round(rows.reduce((sum, row) => sum + Number(row.workHours || 0), 0));
  const wage = round(rows.reduce((sum, row) => sum + Number(row.wage || 0), 0));
  const byWorkshop = state.data.workshops.map((workshop) => ({
    name: workshop.name,
    qty: rows.filter((row) => row.workshopId === workshop.id).reduce((sum, row) => sum + Number(row.qualifiedQty || row.completedQty || 0), 0),
  }));
  const byWorker = state.data.workers.map((worker) => ({
    name: worker.name,
    team: teamName(worker.teamId),
    qty: rows.filter((row) => row.workerId === worker.id).reduce((sum, row) => sum + Number(row.qualifiedQty || row.completedQty || 0), 0),
  })).filter((item) => item.qty > 0).sort((a, b) => b.qty - a.qty);
  return { qty, bad, hours, wage, byWorkshop, byWorker, badRate: qty ? round((bad / (qty + bad)) * 100) : 0 };
}

function renderSalary() {
  const effectiveRows = scopeRecords().filter((row) => ["effective", "supervisor_pending"].includes(row.status));
  const workers = state.data.workers
    .filter((worker) => effectiveRows.some((row) => row.workerId === worker.id))
    .map((worker) => {
      const rows = effectiveRows.filter((row) => row.workerId === worker.id);
      return {
        worker,
        team: teamName(worker.teamId),
        pieceQty: rows.reduce((sum, row) => sum + Number(row.qualifiedQty || row.completedQty || 0), 0),
        hours: round(rows.reduce((sum, row) => sum + Number(row.workHours || 0), 0)),
        wage: round(rows.reduce((sum, row) => sum + Number(row.wage || 0), 0)),
        pending: rows.filter((row) => row.status !== "effective").length,
      };
    })
    .sort((left, right) => right.wage - left.wage);
  const totalWage = workers.reduce((sum, row) => sum + row.wage, 0);
  const scopeText = currentRole() === "statistician" ? `${state.currentUser.scope}，无全厂工资权限` : state.currentUser.scope || "全厂";
  return `
    <section class="stack">
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>工资视图</p>
            <h2>统计员仅可查看和导出本车间工资</h2>
          </div>
          <div class="toolbar">
            <button class="ghost" data-action="export" data-kind="salary" ${canExportSalary() ? "" : "disabled"}>导出本视图</button>
          </div>
        </div>
        <div class="scope-banner">
          <div>
            <strong>${esc(scopeText)}</strong>
            <span>工资来自已生效记录和待终审预估记录，正式薪资以报表归档版本为准。</span>
          </div>
          <div>
            <strong>${money(totalWage)}</strong>
            <span>当前视图工资合计</span>
          </div>
        </div>
        ${table(["工号", "姓名", "班组", "合格产量", "工时", "工资合计", "待终审"], workers.map((row) => `
          <tr>
            <td>${esc(row.worker.code)}</td>
            <td><strong>${esc(row.worker.name)}</strong><small>${esc(row.worker.position)}</small></td>
            <td>${esc(row.team)}</td>
            <td>${row.pieceQty.toLocaleString("zh-CN")}</td>
            <td>${row.hours}</td>
            <td>${money(row.wage)}</td>
            <td>${row.pending ? tag(`${row.pending} 条`, "warning") : tag("无", "success")}</td>
          </tr>
        `).join(""))}
      </div>
    </section>
  `;
}

function renderReports() {
  const types = ["日报", "周报", "月报", "年报", "专项报表"];
  const rows = scopeRecords().filter((row) => row.status === "effective");
  const summary = aggregateStats(rows);
  const currentReport = state.reports.find((item) => item.id === state.currentReportId) || state.reports[0];
  const needsDirectorReview = currentReport
    ? currentReport.status === "pending_director_review"
    : ["月报", "年报"].includes(state.reportType);
  const reviewDisabled = !(needsDirectorReview && canReviewDirectorReports());
  const archiveItems = state.reports.length
    ? state.reports.slice(0, 6).map((item) => `<button class="archive-item" data-action="select-report" data-id="${esc(item.id)}">${esc(item.label || item.reportNo)} ${tag(item.status === "archived" ? "已归档" : item.status === "pending_director_review" ? "待厂长审核" : item.status || "已生成", item.status === "archived" ? "success" : "warning")}</button>`).join("")
    : ["2026-05-12 日报", "2026-W19 周报", "2026-04 月报"].map((item) => `<button class="archive-item">${esc(item)} ${tag("已归档", "success")}</button>`).join("");
  return `
    <section class="stack">
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>报表管理</p>
            <h2>预览、Excel/PDF 导出、打印与归档</h2>
          </div>
          <div class="toolbar">
            <button class="secondary" data-action="archive-report">生成并归档</button>
            <button class="ghost" data-action="export" data-kind="report-excel">Excel 导出</button>
            <button class="ghost" data-action="export" data-kind="report-pdf">PDF 导出</button>
            <button class="ghost" data-action="print">打印</button>
          </div>
        </div>
        <div class="tabs">
          ${types.map((item) => `<button class="${state.reportType === item ? "active" : ""}" data-action="report-type" data-type="${item}">${item}</button>`).join("")}
        </div>
        <div class="report-preview">
          <div class="report-paper">
            <div class="report-title">
              <p>生产厂工作量统计软件</p>
              <h2>${esc(state.reportType)}预览</h2>
              <span>统计范围：${esc(state.currentUser.scope || "全厂")} · 生成时间：2026-05-13 10:30</span>
            </div>
            ${table(["指标", "数值", "说明"], `
              <tr><td>生效记录</td><td>${rows.length}</td><td>仅二级审核通过数据进入统计</td></tr>
              <tr><td>合格产量</td><td>${summary.qty.toLocaleString("zh-CN")}</td><td>计件、返工按配置口径汇总</td></tr>
              <tr><td>总工时</td><td>${summary.hours}</td><td>计时、加班、停工、培训</td></tr>
              <tr><td>工资支出</td><td>${money(summary.wage)}</td><td>按记录快照核算</td></tr>
              <tr><td>不合格率</td><td>${summary.badRate}%</td><td>用于质量专项报表</td></tr>
            `)}
            <div class="signature-line">
              <span>统计人员：何统计</span>
              <span>车间主管：李主管</span>
              <span>厂长审核：${needsDirectorReview ? "待审核" : "不需要"}</span>
            </div>
          </div>
          <aside class="archive-list">
            <h3>历史归档</h3>
            ${archiveItems}
            <button class="primary" data-action="director-approve-report" ${reviewDisabled ? "disabled title=\"月报、年报仅生产厂长或系统管理员可审核\"" : ""}>厂长审核通过</button>
            <button class="ghost" data-action="open-modal" data-modal="integration-notes">联调问题清单</button>
          </aside>
        </div>
      </div>
    </section>
  `;
}

function renderPermissions() {
  const matrixRows = MENU.map((menu) => `
    <tr>
      <td><strong>${esc(menu.label)}</strong></td>
      ${Object.keys(ROLE_LABELS).map((role) => `<td>${menu.roles.includes(role) ? tag("可见", "success") : tag("不可见", "muted")}</td>`).join("")}
    </tr>
  `).join("");
  return `
    <section class="stack">
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>用户、角色和权限</p>
            <h2>无权限菜单不可见，数据范围按角色收敛</h2>
          </div>
          <button class="primary" data-action="open-modal" data-modal="user-form">新增用户</button>
        </div>
        ${table(["账号", "姓名", "角色", "数据范围", "状态", "操作"], state.users.map((user) => `
          <tr>
            <td>${esc(user.username)}</td>
            <td><strong>${esc(user.name)}</strong></td>
            <td>${tag(ROLE_LABELS[user.role], "info")}</td>
            <td>${esc(user.scope)}</td>
            <td>${tag(user.disabled ? "禁用" : "启用", user.disabled ? "muted" : "success")}</td>
            <td>
              <button class="text-btn" data-action="open-modal" data-modal="user-form" data-id="${user.id}">编辑</button>
              <button class="text-btn" data-action="reset-password" data-id="${user.id}">重置密码</button>
              <button class="text-btn danger" data-action="toggle-user" data-id="${user.id}">${user.disabled ? "启用" : "禁用"}</button>
            </td>
          </tr>
        `).join(""))}
      </div>
      <div class="panel">
        <div class="section-title compact">
          <p>功能权限矩阵</p>
          <h2>角色菜单展示规则</h2>
        </div>
        ${table(["菜单", ...Object.values(ROLE_LABELS)], matrixRows)}
      </div>
      <div class="handoff-grid">
        <div class="panel">
          <div class="section-title compact">
            <p>权限菜单清单</p>
            <h2>WS-48 管理端可见性</h2>
          </div>
          <div class="permission-list">
            ${[
              ["班组长待审核", "班组长、系统管理员可见；其他角色只在审核中心查看只读状态。", "按钮：通过、驳回、批量通过。批量通过仅允许无异常记录。"],
              ["车间主管终审", "车间主管、系统管理员可见；统计员和厂长无终审按钮。", "按钮：终审通过、驳回、追溯；薪资核心字段不可编辑。"],
              ["厂长汇总报表审核", "生产厂长、系统管理员可审核；月报、年报待审时按钮启用。", "按钮：审核通过、预览、Excel/PDF 导出、打印。"],
              ["统计员本车间工资", "统计员、车间主管、系统管理员可见；统计员按 workshopId 收敛。", "按钮：导出本视图；全厂工资入口隐藏。"],
              ["报表预览/导出入口", "厂长、统计员、车间主管、系统管理员可见。", "预览、Excel、PDF、打印、归档推送入口完整。"],
              ["无权限状态", "菜单直接隐藏；直接进入页面时回到第一个可用菜单。", "无权限按钮使用 disabled，并用 title 说明原因。"],
            ].map(([title, visible, action]) => `
              <div>
                <strong>${title}</strong>
                <span>${visible}</span>
                <em>${action}</em>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="panel">
          <div class="section-title compact">
            <p>联调问题清单</p>
            <h2>前后端接口对齐点</h2>
          </div>
          <div class="issue-list">
            ${integrationIssues().map((item) => `<p>${esc(item)}</p>`).join("")}
          </div>
        </div>
        <div class="panel full-span">
          <div class="section-title compact">
            <p>异常提示文案</p>
            <h2>审核、报表、权限和导出错误</h2>
          </div>
          <div class="copy-list">
            ${errorCopies().map(([title, copy]) => `<div><strong>${esc(title)}</strong><span>${esc(copy)}</span></div>`).join("")}
          </div>
        </div>
      </div>
    </section>
  `;
}

function integrationIssues() {
  return [
    "工作量接口已按 POST /api/work-records、POST /api/work-records/:id/team-review、POST /api/work-records/:id/workshop-review 对齐；前端已兼容后端 pending_team_review / pending_workshop_review 状态。",
    "前端本地字段 date/type/wage 已兼容后端 workDate/workType/calculatedWage，正式接 API 时仍建议统一响应 DTO。",
    "报表已有 GET /api/reports、POST /api/reports、POST /api/reports/:id/review、GET /api/reports/:id/export?format=excel|pdf。",
    "报表预览目前缺少独立 HTML/JSON 样表预览接口，建议增加 GET /api/reports/:id/preview。",
    "统计员工资视图建议增加 GET /api/salaries?workshopId=mine&period=YYYY-MM，避免前端用统计汇总反推工资明细。",
    "后端需确认统计员仅本车间工资、厂长全厂只读且只可审核月/季/年汇总报表的接口权限。"
  ];
}

function errorCopies() {
  return [
    ["无权限访问", "当前账号无此菜单权限，已返回管理首页。"],
    ["按钮无权限", "当前角色不能执行该操作，请联系管理员调整角色或数据范围。"],
    ["批量审核含异常", "所选记录包含补录、重复报工、质量异常或同步冲突，请逐条处理后再批量通过。"],
    ["驳回原因为空", "请填写驳回原因，原因将写入审核链路。"],
    ["报表待审核", "该汇总报表需生产厂长审核后才能归档和推送。"],
    ["报表预览不可用", "报表预览接口暂未返回样表数据，请先使用导出文件核对。"],
    ["导出失败", "报表文件生成失败，请稍后重试或联系管理员查看导出日志。"],
    ["工资越权", "统计员只能查看和导出本车间工资数据。"],
  ];
}

function renderSettings() {
  const s = state.data.settings;
  return `
    <section class="settings-grid">
      <form class="panel" data-action="save-settings">
        <div class="section-title compact">
          <p>基础参数</p>
          <h2>审核、补录、工资与提醒规则</h2>
        </div>
        <div class="form-grid">
          <label><span>统计周规则</span><input name="weekRule" value="${esc(s.weekRule)}" /></label>
          <label><span>普通补录天数</span><input name="normalBackfillDays" type="number" value="${esc(s.normalBackfillDays)}" /></label>
          <label><span>班组审核时效/小时</span><input name="teamAuditHours" type="number" value="${esc(s.teamAuditHours)}" /></label>
          <label><span>主管审核时效/小时</span><input name="supervisorAuditHours" type="number" value="${esc(s.supervisorAuditHours)}" /></label>
          <label><span>计件规则</span><input name="pieceDeductRule" value="${esc(s.pieceDeductRule)}" /></label>
          <label><span>周末加班倍数</span><input name="overtimeWeekend" type="number" step="0.1" value="${esc(s.overtimeWeekend)}" /></label>
          <label><span>停工工资比例</span><input name="downtimeRate" type="number" step="0.1" value="${esc(s.downtimeRate)}" /></label>
          <label><span>提醒方式</span><select name="reminder"><option>短信 + 邮件</option><option>仅短信</option><option>仅邮件</option></select></label>
        </div>
        <div class="form-actions"><button class="primary" type="submit">保存设置</button></div>
      </form>
      <div class="panel">
        <div class="panel-head">
          <div class="section-title compact">
            <p>备份恢复</p>
            <h2>本机 + NAS 双备份，保留 ${esc(s.retentionMonths)} 个月</h2>
          </div>
          <button class="secondary" data-action="manual-backup">立即备份</button>
        </div>
        <div class="backup-config">
          <span>时间：${esc(s.backupTime)}</span>
          <span>路径：${esc(s.backupPath)}</span>
        </div>
        ${table(["备份编号", "类型", "时间", "大小", "状态", "操作"], state.data.backups.map((row) => `
          <tr>
            <td>${esc(row.no)}</td>
            <td>${esc(row.type)}</td>
            <td>${esc(row.time)}</td>
            <td>${esc(row.size)}</td>
            <td>${tag(row.status, row.status === "成功" ? "success" : "danger")}</td>
            <td><button class="text-btn danger" data-action="restore-backup" data-id="${row.id}">恢复</button></td>
          </tr>
        `).join(""))}
      </div>
      <div class="panel full-span">
        <div class="panel-head">
          <div class="section-title compact">
            <p>日志管理</p>
            <h2>登录、操作、数据、系统日志</h2>
          </div>
          <button class="ghost" data-action="export" data-kind="logs">导出日志</button>
        </div>
        ${table(["类型", "用户", "模块", "操作", "结果", "IP", "时间"], state.data.logs.map((log) => `
          <tr>
            <td>${esc(log.type)}</td>
            <td>${esc(log.user)}</td>
            <td>${esc(log.module)}</td>
            <td>${esc(log.action)}</td>
            <td>${tag(log.result, log.result === "成功" ? "success" : "danger")}</td>
            <td>${esc(log.ip)}</td>
            <td>${esc(log.time)}</td>
          </tr>
        `).join(""))}
      </div>
    </section>
  `;
}

function table(headers, body) {
  return `
    <div class="table-wrap">
      <table>
        <thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join("")}</tr></thead>
        <tbody>${body || `<tr><td colspan="${headers.length}"><div class="empty-mini">暂无数据</div></td></tr>`}</tbody>
      </table>
    </div>
  `;
}

function renderModal() {
  const modal = state.modal;
  const titleMap = {
    profile: "当前用户",
    "master-form": "基础资料维护",
    "reject-record": "填写驳回原因",
    "user-form": "用户维护",
    "integration-notes": "联调问题清单",
    conflict: "同步冲突处理",
    "confirm": "操作确认",
  };
  return `
    <div class="modal-backdrop" data-action="close-modal">
      <section class="modal" data-modal-panel>
        <header>
          <h2>${esc(titleMap[modal.type] || "弹窗")}</h2>
          <button class="icon-btn" data-action="close-modal">×</button>
        </header>
        ${renderModalBody(modal)}
      </section>
    </div>
  `;
}

function renderModalBody(modal) {
  if (modal.type === "profile") {
    return `
      <div class="modal-body">
        <div class="profile-card">
          <div class="avatar">${esc(state.currentUser.name.slice(0, 1))}</div>
          <div>
            <strong>${esc(state.currentUser.name)}</strong>
            <p>${esc(ROLE_LABELS[currentRole()])} · ${esc(state.currentUser.scope)}</p>
          </div>
        </div>
        ${state.currentUser.firstLoginRequired ? `<div class="notice warning">首次登录用户需修改密码后继续使用系统。</div>` : ""}
        <form class="form-grid" data-action="change-password">
          <label><span>新密码</span><input name="password" type="password" required placeholder="至少 6 位" /></label>
          <label><span>确认密码</span><input name="password2" type="password" required /></label>
          <div class="form-error span-2" data-password-error></div>
          <div class="form-actions span-2"><button class="primary" type="submit">修改密码</button></div>
        </form>
      </div>
    `;
  }
  if (modal.type === "master-form") return renderMasterForm(modal.kind || state.masterTab, modal.id);
  if (modal.type === "integration-notes") {
    return `
      <div class="modal-body">
        <div class="issue-list">
          ${integrationIssues().map((item) => `<p>${esc(item)}</p>`).join("")}
        </div>
      </div>
    `;
  }
  if (modal.type === "conflict") return renderConflictModal(modal.id);
  if (modal.type === "reject-record") {
    return `
      <form class="modal-body" data-action="reject-record" data-id="${modal.id}">
        <label><span>驳回原因</span><textarea name="reason" required placeholder="请说明数量、工时、工序或补录原因的问题"></textarea></label>
        <div class="form-error" data-reject-error></div>
        <div class="form-actions"><button class="ghost" type="button" data-action="close-modal">取消</button><button class="danger-btn" type="submit">确认驳回</button></div>
      </form>
    `;
  }
  if (modal.type === "user-form") return renderUserForm(modal.id);
  if (modal.type === "confirm") {
    return `
      <div class="modal-body">
        <p class="confirm-text">${esc(modal.message)}</p>
        <div class="form-actions"><button class="ghost" data-action="close-modal">取消</button><button class="${modal.danger ? "danger-btn" : "primary"}" data-action="${esc(modal.confirmAction)}" data-id="${esc(modal.id || "")}" data-kind="${esc(modal.kind || "")}">确认</button></div>
      </div>
    `;
  }
  return `<div class="modal-body">暂无内容</div>`;
}

function renderMasterForm(kind, id) {
  const item = id ? state.data[kind].find((row) => row.id === id) : null;
  const readonly = !canWriteMaster();
  const fieldsByKind = {
    workers: [
      ["code", "工人编号", "text"], ["name", "姓名", "text"], ["phone", "联系方式", "text"], ["position", "岗位", "text"],
      ["age", "年龄", "number"], ["pieceUnitPrice", "计件单价", "number"], ["hourlyRate", "计时工资", "number"], ["remark", "备注", "text"],
    ],
    workshops: [["code", "车间编号", "text"], ["name", "车间名称", "text"], ["manager", "负责人", "text"], ["phone", "电话", "text"], ["description", "描述", "text"]],
    teams: [["code", "班组编号", "text"], ["name", "班组名称", "text"], ["memberCount", "人数", "number"], ["description", "描述", "text"]],
    processes: [["code", "工序编号", "text"], ["name", "工序名称", "text"], ["pieceUnitPrice", "计件单价", "number"], ["standardHours", "标准工时", "number"], ["description", "描述", "text"], ["remark", "备注", "text"]],
  };
  const statusOptions = kind === "workers" ? ["正常", "离职", "禁用"] : ["启用", "停用"];
  return `
    <form class="modal-body" data-action="save-master" data-kind="${kind}" data-id="${esc(id || "")}">
      <div class="form-grid">
        ${fieldsByKind[kind].map(([name, label, type]) => {
          const required = ["code", "name", "phone", "position", "age", "pieceUnitPrice", "hourlyRate", "manager", "memberCount", "pieceUnitPrice", "standardHours"].includes(name);
          return `<label><span>${label}</span><input name="${name}" type="${type}" value="${esc(item?.[name] ?? "")}" ${readonly ? "disabled" : ""} ${required ? "required" : ""} /></label>`;
        }).join("")}
        ${kind !== "workshops" ? `<label><span>所属车间</span><select name="workshopId" ${readonly ? "disabled" : ""}>${state.data.workshops.map((row) => `<option value="${row.id}" ${(item?.workshopId || item?.workshopIds?.[0]) === row.id ? "selected" : ""}>${esc(row.name)}</option>`).join("")}</select></label>` : ""}
        ${kind === "workers" ? `<label><span>所属班组</span><select name="teamId" ${readonly ? "disabled" : ""}>${state.data.teams.map((row) => `<option value="${row.id}" ${item?.teamId === row.id ? "selected" : ""}>${esc(row.name)}</option>`).join("")}</select></label><label><span>工资方式</span><select name="wageType" ${readonly ? "disabled" : ""}>${["计件", "计时", "混合"].map((value) => `<option ${item?.wageType === value ? "selected" : ""}>${value}</option>`).join("")}</select></label>` : ""}
        ${kind === "teams" ? `<label><span>班组长</span><select name="leaderWorkerId" ${readonly ? "disabled" : ""}>${state.data.workers.map((row) => `<option value="${row.id}" ${item?.leaderWorkerId === row.id ? "selected" : ""}>${esc(row.name)}</option>`).join("")}</select></label>` : ""}
        <label><span>状态</span><select name="status" ${readonly ? "disabled" : ""}>${statusOptions.map((status) => `<option ${item?.status === status ? "selected" : ""}>${status}</option>`).join("")}</select></label>
      </div>
      <div class="form-error" data-master-error></div>
      <div class="form-actions"><button class="ghost" type="button" data-action="close-modal">${readonly ? "关闭" : "取消"}</button>${readonly ? "" : `<button class="primary" type="submit">保存</button>`}</div>
    </form>
  `;
}

function renderUserForm(id) {
  const user = id ? state.users.find((item) => item.id === id) : null;
  return `
    <form class="modal-body" data-action="save-user" data-id="${esc(id || "")}">
      <div class="form-grid">
        <label><span>账号</span><input name="username" value="${esc(user?.username || "")}" required /></label>
        <label><span>姓名</span><input name="name" value="${esc(user?.name || "")}" required /></label>
        <label><span>角色</span><select name="role">${Object.entries(ROLE_LABELS).map(([role, label]) => `<option value="${role}" ${user?.role === role ? "selected" : ""}>${label}</option>`).join("")}</select></label>
        <label><span>数据范围</span><input name="scope" value="${esc(user?.scope || "全厂")}" required /></label>
        <label><span>初始密码</span><input name="password" type="password" value="${esc(user?.password || "123456")}" required /></label>
        <label><span>首次改密</span><select name="firstLoginRequired"><option value="false">否</option><option value="true" ${user?.firstLoginRequired ? "selected" : ""}>是</option></select></label>
      </div>
      <div class="form-error" data-user-error></div>
      <div class="form-actions"><button class="ghost" type="button" data-action="close-modal">取消</button><button class="primary" type="submit">保存</button></div>
    </form>
  `;
}

function renderConflictModal(id) {
  const row = state.data.records.find((item) => item.id === id);
  const queued = state.queue.find((item) => item.id === id);
  if (!row || !queued) return `<div class="modal-body">冲突记录不存在或已处理。</div>`;
  const server = queued.conflict?.serverRecord || {};
  const local = queued.conflict?.localRecord || toApiWorkRecord(row);
  const differences = queued.conflict?.differences?.length ? queued.conflict.differences : diffDisplay(local, server);
  return `
    <div class="modal-body">
      <div class="notice warning">${esc(queued.message || "服务端存在可能重复或版本不一致的记录，请确认处理方式。")}</div>
      <div class="conflict-grid">
        <section>
          <h3>本地记录</h3>
          ${renderConflictFacts(local)}
        </section>
        <section>
          <h3>服务端记录</h3>
          ${renderConflictFacts(server)}
        </section>
      </div>
      <div class="conflict-diff">
        <h3>差异字段</h3>
        ${differences.length ? differences.map((item) => `
          <div>
            <strong>${esc(fieldLabel(item.field))}</strong>
            <span>本地：${esc(displayConflictValue(item.local))}</span>
            <span>服务端：${esc(displayConflictValue(item.server))}</span>
          </div>
        `).join("") : `<p class="hint">主要冲突为同人同日同班次同工序重复报工，字段内容无明显差异。</p>`}
      </div>
      <div class="form-actions conflict-actions">
        <button class="ghost" data-action="conflict-edit" data-id="${esc(id)}">重新编辑</button>
        <button class="secondary" data-action="conflict-server" data-id="${esc(id)}">保留服务端</button>
        <button class="primary" data-action="conflict-continue" data-id="${esc(id)}">允许继续提交</button>
      </div>
    </div>
  `;
}

function renderConflictFacts(record) {
  return `
    <dl class="detail-list compact-list">
      <div><dt>工人</dt><dd>${esc(workerName(record.workerId) || record.workerId || "-")}</dd></div>
      <div><dt>车间/班组</dt><dd>${esc(workshopName(record.workshopId) || record.workshopId || "-")} / ${esc(teamName(record.teamId) || record.teamId || "-")}</dd></div>
      <div><dt>工序</dt><dd>${esc(processName(record.processId) || record.processId || "-")}</dd></div>
      <div><dt>日期班次</dt><dd>${esc(record.workDate || record.date || "-")} ${esc(record.shift || "")}</dd></div>
      <div><dt>产量/工时</dt><dd>${esc(record.qualifiedQty ?? "-")} / ${esc(record.workHours ?? "-")}</dd></div>
      <div><dt>状态</dt><dd>${statusTag(record.status || "pending_team_review")}</dd></div>
    </dl>
  `;
}

function diffDisplay(local, server) {
  return ["workerId", "workshopId", "teamId", "processId", "workType", "workDate", "shift", "completedQty", "qualifiedQty", "workHours", "remark"]
    .filter((field) => String(local?.[field] ?? "") !== String(server?.[field] ?? ""))
    .map((field) => ({ field, local: local?.[field] ?? "", server: server?.[field] ?? "" }));
}

function fieldLabel(field) {
  return {
    workerId: "工人",
    workshopId: "车间",
    teamId: "班组",
    processId: "工序",
    workType: "类型",
    workDate: "日期",
    shift: "班次",
    completedQty: "完成数量",
    qualifiedQty: "合格数量",
    workHours: "工时",
    remark: "备注",
    backfillReason: "补录原因",
  }[field] || field;
}

function displayConflictValue(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (Array.isArray(value)) return value.join("、");
  if (typeof value === "object") return JSON.stringify(value);
  return value;
}

function renderDrawer() {
  const row = state.data.records.find((item) => item.id === state.drawer.id);
  if (!row) return "";
  const history = [
    ...row.history,
    ...row.approvals.map((item) => ({ time: item.time, user: item.approver, action: `${item.level}${item.action}`, detail: `${item.from} -> ${item.to}：${item.opinion}` })),
  ];
  return `
    <aside class="drawer">
      <header>
        <div>
          <p>追溯详情</p>
          <h2>${esc(row.recordNo)}</h2>
        </div>
        <button class="icon-btn" data-action="close-drawer">×</button>
      </header>
      <div class="drawer-body">
        <dl class="detail-list">
          <div><dt>工人</dt><dd>${esc(workerName(row.workerId))}</dd></div>
          <div><dt>组织</dt><dd>${esc(workshopName(row.workshopId))} / ${esc(teamName(row.teamId))}</dd></div>
          <div><dt>工序</dt><dd>${esc(processName(row.processId))}</dd></div>
          <div><dt>类型</dt><dd>${esc(WORK_TYPE_LABELS[row.type])}</dd></div>
          <div><dt>日期班次</dt><dd>${esc(row.date)} ${esc(row.shift)}</dd></div>
          <div><dt>状态</dt><dd>${statusTag(row.status)}</dd></div>
          <div><dt>同步状态</dt><dd>${syncStatusTag(row.syncStatus)}</dd></div>
          <div><dt>工资快照</dt><dd>${money(row.wage)}</dd></div>
        </dl>
        <h3>审核与变更历史</h3>
        <div class="timeline">
          ${history.map((item) => `
            <div class="timeline-item">
              <span></span>
              <div><strong>${esc(item.action)}</strong><p>${esc(item.time)} · ${esc(item.user)}</p><em>${esc(item.detail)}</em></div>
            </div>
          `).join("")}
        </div>
      </div>
    </aside>
  `;
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function validateRecord(values) {
  const type = values.type;
  const completed = Number(values.completedQty || 0);
  const qualified = Number(values.qualifiedQty || 0);
  const hours = Number(values.workHours || 0);
  if (!values.workerId || !values.date || !values.shift || !values.processId) return "请完整选择工人、日期、班次和工序。";
  if (["piece", "rework"].includes(type)) {
    if (!Number.isInteger(completed) || completed <= 0) return "完成数量必须为正整数。";
    if (qualified < 0 || qualified > completed) return "合格数量不能大于完成数量，也不能小于 0。";
  }
  if (["hourly", "overtime", "downtime", "training"].includes(type)) {
    if (hours <= 0 || hours % 0.5 !== 0) return "工作时长必须大于 0，且按 0.5 小时递增。";
  }
  if (values.isBackfilled === "true" && !values.backfillReason.trim()) return "补录必须填写原因。";
  return "";
}

function buildRecord(values, status = "team_pending") {
  const worker = byId("workers", values.workerId);
  const process = byId("processes", values.processId);
  const completed = Number(values.completedQty || 0);
  const qualified = Number(values.qualifiedQty || 0);
  const hours = Number(values.workHours || 0);
  const isPiece = ["piece", "rework"].includes(values.type);
  const wage = isPiece
    ? qualified * Number(process.pieceUnitPrice || worker.pieceUnitPrice || 0)
    : hours * Number(worker.hourlyRate || 0) * (values.type === "overtime" ? state.data.settings.overtimeWeekday : values.type === "downtime" ? state.data.settings.downtimeRate : 1);
  const id = `r${Date.now()}`;
  return {
    id,
    recordNo: `WR-${values.date.replaceAll("-", "")}-${String(state.data.records.length + 1).padStart(4, "0")}`,
    workerId: worker.id,
    workshopId: worker.workshopId,
    teamId: worker.teamId,
    processId: process.id,
    type: values.type,
    date: values.date,
    shift: values.shift,
    completedQty: isPiece ? completed : 0,
    qualifiedQty: isPiece ? qualified : 0,
    unqualifiedQty: isPiece ? Math.max(0, completed - qualified) : 0,
    workHours: isPiece ? 0 : hours,
    wage: round(wage),
    status,
    isBackfilled: values.isBackfilled === "true",
    backfillReason: values.backfillReason,
    submitterId: state.currentUser.id,
    submittedAt: `${values.date} 10:30`,
    remark: values.remark,
    syncStatus: state.networkMode === "online" ? "success" : "pending",
    approvals: [],
    history: [{ time: `${values.date} 10:30`, user: state.currentUser.name, action: status === "draft" ? "保存草稿" : "提交审核", detail: values.remark || "新增工作量记录" }],
  };
}

async function approveRecords(ids) {
  const approved = [];
  for (const id of ids) {
    const row = state.data.records.find((item) => item.id === id);
    if (!row || !canApproveRecord(row)) continue;
    const role = currentRole();
    if (state.dataSource === "api") {
      try {
        const endpoint = row.status === "team_pending"
          ? `/api/work-records/${row.serverRecordId || row.id}/team-review`
          : `/api/work-records/${row.serverRecordId || row.id}/workshop-review`;
        const result = await apiWithSession(endpoint, {
          method: "POST",
          body: JSON.stringify({ action: "approve", opinion: "同意" }),
        });
        Object.assign(row, normalizeApiRecord(result), { serverRecordId: result.id || row.serverRecordId, syncStatus: "success" });
        approved.push(id);
      } catch (error) {
        setToast(`审核失败：${error.message}`, isAuthError(error) ? "danger" : "warning");
      }
      continue;
    }
    if (row.status === "team_pending" && ["team_leader", "system_admin"].includes(role)) {
      row.approvals.push({ level: "班组长", approver: state.currentUser.name, action: "通过", opinion: "核对无异常", time: "2026-05-13 10:40", from: STATUS_LABELS[row.status], to: STATUS_LABELS.supervisor_pending });
      row.history.push({ time: "2026-05-13 10:40", user: state.currentUser.name, action: "班组长通过", detail: "进入车间主管审核" });
      row.status = "supervisor_pending";
      approved.push(id);
    } else if (["supervisor_pending", "change_pending", "delete_pending"].includes(row.status) && ["workshop_manager", "system_admin", "factory_director"].includes(role)) {
      const next = row.status === "delete_pending" ? "voided" : "effective";
      row.approvals.push({ level: role === "factory_director" ? "厂长" : "车间主管", approver: state.currentUser.name, action: "通过", opinion: "同意生效", time: "2026-05-13 10:45", from: STATUS_LABELS[row.status], to: STATUS_LABELS[next] });
      row.history.push({ time: "2026-05-13 10:45", user: state.currentUser.name, action: "审核通过", detail: `状态变更为${STATUS_LABELS[next]}` });
      row.status = next;
      approved.push(id);
    }
  }
  persist();
  state.selectedApproval.clear();
  setToast(approved.length ? `已通过 ${approved.length} 条记录` : "没有可通过的记录", approved.length ? "success" : "warning");
}

async function rejectRecord(id, reason) {
  const row = state.data.records.find((item) => item.id === id);
  if (!row || !canApproveRecord(row)) return false;
  const from = row.status;
  if (state.dataSource === "api") {
    const endpoint = row.status === "team_pending"
      ? `/api/work-records/${row.serverRecordId || row.id}/team-review`
      : `/api/work-records/${row.serverRecordId || row.id}/workshop-review`;
    const result = await apiWithSession(endpoint, {
      method: "POST",
      body: JSON.stringify({ action: "reject", opinion: reason }),
    });
    Object.assign(row, normalizeApiRecord(result), { serverRecordId: result.id || row.serverRecordId, syncStatus: "success" });
    persist();
    return true;
  }
  row.status = from === "team_pending" ? "team_rejected" : "supervisor_rejected";
  row.approvals.push({ level: currentRole() === "team_leader" ? "班组长" : "车间主管", approver: state.currentUser.name, action: "驳回", opinion: reason, time: "2026-05-13 10:50", from: STATUS_LABELS[from], to: STATUS_LABELS[row.status] });
  row.history.push({ time: "2026-05-13 10:50", user: state.currentUser.name, action: "审核驳回", detail: reason });
  persist();
  return true;
}

function queueRecord(row, status = "pending", message = "等待联网同步") {
  state.queue = state.queue.filter((item) => item.id !== row.id);
  state.queue.push({
    id: row.id,
    time: Date.now(),
    status,
    message,
    attempts: 0,
  });
  row.syncStatus = status;
}

function cycleNetworkMode() {
  const next = state.networkMode === "online" ? "weak" : state.networkMode === "weak" ? "offline" : "online";
  state.networkMode = next;
  state.offline = next === "offline";
  persist();
  setToast(`已切换为${networkCopy().title}`, next === "online" ? "success" : "warning");
}

async function syncQueuedRecords() {
  const candidates = state.queue.filter((item) => !["syncing", "conflict"].includes(item.status));
  if (state.networkMode === "offline") {
    candidates.forEach((queued) => {
      const row = state.data.records.find((item) => item.id === queued.id);
      queued.status = "pending";
      queued.message = "当前无网，保留本机缓存";
      if (row) row.syncStatus = "pending";
    });
    persist();
    setToast("当前无网，记录仍保留在待同步列表", "warning");
    return;
  }
  if (!candidates.length) {
    setToast(state.queue.some((item) => item.status === "conflict") ? "存在冲突记录，请先处理冲突" : "当前没有待同步记录", "warning");
    return;
  }
  candidates.forEach((queued) => {
    const row = state.data.records.find((item) => item.id === queued.id);
    queued.status = "syncing";
    queued.message = state.networkMode === "weak" ? "弱网同步中，超时会保留本地记录" : "正在提交到后端";
    queued.attempts = Number(queued.attempts || 0) + 1;
    if (row) row.syncStatus = "syncing";
  });
  persist();
  render();
  if (state.networkMode === "weak") {
    await new Promise((resolve) => window.setTimeout(resolve, 450));
  }
  if (state.dataSource !== "api") {
    applyLocalSyncResults(candidates);
    return;
  }
  try {
    const payload = candidates
      .map((queued) => state.data.records.find((row) => row.id === queued.id))
      .filter(Boolean)
      .map(toApiWorkRecord);
    const data = await apiWithSession("/api/mobile/work-records/sync", {
      method: "POST",
      body: JSON.stringify({ records: payload }),
    });
    applySyncResults(data.results || []);
  } catch (error) {
    if (isAuthError(error)) {
      preserveQueueForAuthError();
      setToast("登录过期，本地记录已保留，重新登录后继续同步", "danger");
      render();
      return;
    }
    candidates.forEach((queued) => {
      const row = state.data.records.find((item) => item.id === queued.id);
      queued.status = "retry";
      queued.message = state.networkMode === "weak" ? "弱网同步超时，待重试" : `同步失败：${error.message}`;
      if (row) row.syncStatus = "retry";
    });
    persist();
    setToast(state.networkMode === "weak" ? "弱网重试已保留，本地记录未丢失" : "同步失败，已保留到待重试列表", "warning");
  }
}

function applyLocalSyncResults(candidates) {
  let success = 0;
  let failed = 0;
  candidates.forEach((queued, index) => {
    const row = state.data.records.find((item) => item.id === queued.id);
    if (!row) return;
    if (state.networkMode === "weak" && index % 3 === 0) {
      queued.status = "retry";
      queued.message = "弱网同步超时，待重试";
      row.syncStatus = "retry";
      failed += 1;
      return;
    }
    const duplicate = state.data.records.find((candidate) =>
      candidate.id !== row.id &&
      candidate.workerId === row.workerId &&
      candidate.date === row.date &&
      candidate.shift === row.shift &&
      candidate.processId === row.processId &&
      candidate.syncStatus === "success"
    );
    if (duplicate) {
      queued.status = "conflict";
      queued.message = "存在同人同日同班次同工序记录，请确认是否保留多条报工";
      queued.conflict = { serverRecord: duplicate, localRecord: row, differences: diffDisplay(row, duplicate) };
      row.syncStatus = "conflict";
      failed += 1;
      return;
    }
    queued.status = "success";
    queued.message = "同步成功，进入审核流";
    row.syncStatus = "success";
    success += 1;
  });
  state.queue = state.queue.filter((item) => item.status !== "success");
  if (state.networkMode === "online") state.offline = false;
  persist();
  setToast(failed ? `同步成功 ${success} 条，仍有 ${failed} 条需处理` : success ? `已同步 ${success} 条离线记录` : "当前没有待同步记录", failed ? "warning" : "success");
}

function applySyncResults(results) {
  let success = 0;
  let failed = 0;
  let conflict = 0;
  results.forEach((result) => {
    const queued = state.queue.find((item) => item.id === result.clientId);
    const row = state.data.records.find((item) => item.id === result.clientId);
    if (!queued || !row) return;
    queued.status = result.status;
    queued.message = translateApiError(result.code || "", result.message, result.status === "success" ? 200 : 400) || syncResultMessage(result.status);
    if (result.status === "success") {
      success += 1;
      const serverRecord = normalizeApiRecord(result.serverRecord || {});
      Object.assign(row, serverRecord, {
        id: row.id,
        serverRecordId: result.serverRecord?.id || row.serverRecordId,
        syncStatus: "success",
        allowDuplicate: false,
      });
    } else if (result.status === "conflict") {
      conflict += 1;
      row.syncStatus = "conflict";
      queued.conflict = {
        code: result.code,
        serverRecord: normalizeRecord(result.serverRecord || {}),
        localRecord: normalizeRecord(result.localRecord || toApiWorkRecord(row)),
        differences: result.differences || [],
      };
    } else {
      failed += 1;
      row.syncStatus = "failed";
      queued.code = result.code;
    }
  });
  state.queue = state.queue.filter((item) => item.status !== "success");
  if (state.networkMode === "online") state.offline = false;
  persist();
  setToast(
    conflict || failed
      ? `同步成功 ${success} 条，冲突 ${conflict} 条，失败 ${failed} 条`
      : `已同步 ${success} 条离线记录`,
    conflict || failed ? "warning" : "success"
  );
}

function syncResultMessage(status) {
  return {
    success: "同步成功，进入审核流",
    conflict: "存在冲突，请人工确认",
    failed: "同步失败，请检查后重试",
    retry: "待重试",
  }[status] || "等待处理";
}

function toApiWorkRecord(row) {
  const workType = row.workType || row.type;
  const payload = {
    workerId: row.workerId,
    workshopId: row.workshopId,
    teamId: row.teamId,
    processId: row.processId,
    workType,
    workDate: row.workDate || row.date,
    shift: row.shift,
    completedQty: row.completedQty,
    qualifiedQty: row.qualifiedQty,
    workHours: row.workHours,
    remark: row.remark || "",
    backfillReason: row.backfillReason || (row.isBackfilled ? "离线补录" : ""),
    allowDuplicate: row.allowDuplicate === true,
    conflictPolicy: row.allowDuplicate === true ? "allow_duplicate" : "",
  };
  if (workType === "overtime") payload.overtimeType = row.overtimeType || "weekday";
  if (workType === "downtime") {
    payload.downtimeReason = row.downtimeReason || "equipment";
    payload.downtimeStart = row.downtimeStart || `${payload.workDate}T08:00:00+08:00`;
    payload.downtimeEnd = row.downtimeEnd || `${payload.workDate}T${String(8 + Number(row.workHours || 1)).padStart(2, "0")}:00:00+08:00`;
  }
  if (workType === "training") {
    payload.trainingContent = row.trainingContent || row.remark || "现场培训";
    payload.trainingDepartment = row.trainingDepartment || "生产部";
    payload.trainingStart = row.trainingStart || `${payload.workDate}T08:00:00+08:00`;
    payload.trainingEnd = row.trainingEnd || `${payload.workDate}T${String(8 + Number(row.workHours || 1)).padStart(2, "0")}:00:00+08:00`;
  }
  if (workType === "rework") payload.reworkReason = row.reworkReason || row.remark || "返工记录";
  return payload;
}

async function submitRecordOnline(row) {
  if (state.networkMode !== "online") {
    queueRecord(row, state.networkMode === "weak" ? "retry" : "pending", state.networkMode === "weak" ? "弱网保护：已缓存，建议手动同步" : "无网暂存，等待联网同步");
    return { queued: true };
  }
  if (state.dataSource !== "api") {
    row.syncStatus = "success";
    return { queued: false, status: "success" };
  }
  try {
    const serverRecord = await apiWithSession("/api/work-records", {
      method: "POST",
      body: JSON.stringify(toApiWorkRecord(row)),
    });
    const normalized = normalizeApiRecord(serverRecord);
    Object.assign(row, normalized, { serverRecordId: serverRecord.id, syncStatus: "success" });
    return { queued: false, status: "success" };
  } catch (error) {
    if (isAuthError(error)) {
      queueRecord(row, "retry", "登录过期，本地记录未丢失，重新登录后可继续同步");
      preserveQueueForAuthError();
      return { queued: true, status: "auth_expired" };
    }
    queueRecord(row, "retry", `接口异常：${error.message}`);
    return { queued: true, status: "retry" };
  }
}

function applyParsedQr(parsed, form) {
  const worker = findLocalWorkerByApi(parsed.worker);
  const process = findLocalProcessByApi(parsed.process);
  if (worker) form.workerId.value = worker.id;
  if (process) form.processId.value = process.id;
  if (parsed.shift) form.shift.value = parsed.shift;
  if (parsed.workDate) form.date.value = parsed.workDate;
}

function findLocalWorkerByApi(worker = {}) {
  return state.data.workers.find((item) =>
    item.id === worker.id ||
    item.code === worker.code
  );
}

function findLocalProcessByApi(process = {}) {
  const normalizedCode = String(process.code || "").replace(/[^A-Z0-9]/gi, "").toUpperCase();
  return state.data.processes.find((item) =>
    item.id === process.id ||
    item.code === process.code ||
    item.code.replace(/[^A-Z0-9]/gi, "").toUpperCase() === normalizedCode
  );
}

function reopenConflictRecord(id) {
  const queued = state.queue.find((item) => item.id === id);
  const row = state.data.records.find((item) => item.id === id);
  if (!queued || !row) return;
  queued.status = "retry";
  queued.message = "请在表单中重新编辑后再同步";
  delete queued.conflict;
  row.syncStatus = "retry";
  state.modal = null;
  state.page = "entry";
  persist();
  setToast("冲突记录已转为待编辑状态，本地记录未丢失", "warning");
}

function keepServerConflictRecord(id) {
  const queued = state.queue.find((item) => item.id === id);
  const row = state.data.records.find((item) => item.id === id);
  if (!queued || !row) return;
  const server = queued.conflict?.serverRecord;
  if (server?.id) {
    Object.assign(row, normalizeRecord({ ...server, id: row.id, serverRecordId: server.id, syncStatus: "success" }));
  }
  row.syncStatus = "success";
  state.queue = state.queue.filter((item) => item.id !== id);
  state.modal = null;
  persist();
  setToast("已保留服务端记录，本地冲突项已移出待同步列表");
}

async function continueConflictRecord(id) {
  const queued = state.queue.find((item) => item.id === id);
  const row = state.data.records.find((item) => item.id === id);
  if (!queued || !row) return;
  row.allowDuplicate = true;
  queued.status = "retry";
  queued.message = "已允许继续提交，等待同步";
  delete queued.conflict;
  state.modal = null;
  persist();
  await syncQueuedRecords();
}

function exportCsv(kind) {
  let lines;
  if (kind === "salary") {
    const rows = scopeRecords().filter((row) => ["effective", "supervisor_pending"].includes(row.status));
    lines = [
      ["工号", "姓名", "车间", "班组", "合格产量", "工时", "工资", "状态"],
      ...rows.map((row) => [
        byId("workers", row.workerId)?.code || "",
        workerName(row.workerId),
        workshopName(row.workshopId),
        teamName(row.teamId),
        row.qualifiedQty || row.completedQty || 0,
        row.workHours || 0,
        row.wage,
        STATUS_LABELS[row.status],
      ]),
    ];
  } else if (kind?.startsWith("report")) {
    const rows = scopeRecords().filter((row) => row.status === "effective");
    const summary = aggregateStats(rows);
    lines = [
      ["报表类型", state.reportType],
      ["统计范围", state.currentUser.scope || "全厂"],
      ["生效记录", rows.length],
      ["合格产量", summary.qty],
      ["总工时", summary.hours],
      ["工资支出", summary.wage],
      ["不合格率", `${summary.badRate}%`],
    ];
  } else {
    const rows = kind === "query" ? queryRecords() : scopeRecords();
    lines = [
      ["单号", "工人", "车间", "班组", "工序", "类型", "日期", "状态", "工资"],
      ...rows.map((row) => [row.recordNo, workerName(row.workerId), workshopName(row.workshopId), teamName(row.teamId), processName(row.processId), WORK_TYPE_LABELS[row.type], row.date, STATUS_LABELS[row.status], row.wage]),
    ];
  }
  const csv = lines.map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `sc-djp-${kind}-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  setToast("已生成导出文件入口");
}

function exportData(kind) {
  if (state.dataSource === "api" && kind?.startsWith("report")) {
    exportCurrentReport(kind.endsWith("pdf") ? "pdf" : "excel");
    return;
  }
  exportCsv(kind);
}

async function generateReport() {
  if (state.dataSource !== "api") {
    setToast(`${state.reportType}已生成并归档`);
    return;
  }
  setLoading(true);
  try {
    const period = REPORT_TYPE_TO_API[state.reportType] || "daily";
    const payload = period === "custom"
      ? { reportType: "custom", startDate: today(), endDate: today(), title: `${state.reportType}-${today()}` }
      : { reportType: period, date: today(), title: `${state.reportType}-${today()}` };
    const report = await apiWithSession("/api/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    state.currentReportId = report.id;
    state.reports = [normalizeReport(report), ...state.reports.filter((item) => item.id !== report.id)];
    persist();
    setToast(report.status === "pending_director_review" ? "报表已生成，待厂长审核" : "报表已生成并归档");
  } catch (error) {
    setToast(`报表生成失败：${error.message}`, "danger");
  } finally {
    setLoading(false);
  }
}

async function reviewCurrentReport() {
  if (state.dataSource !== "api") {
    setToast("厂长审核已记录，报表归档生效");
    return;
  }
  const id = state.currentReportId || state.reports.find((item) => item.status === "pending_director_review")?.id;
  if (!id) return setToast("暂无待审核报表，请先生成月报或年报", "warning");
  setLoading(true);
  try {
    const report = await apiWithSession(`/api/reports/${id}/review`, {
      method: "POST",
      body: JSON.stringify({ action: "approve", opinion: "同意归档" }),
    });
    state.reports = [normalizeReport(report), ...state.reports.filter((item) => item.id !== report.id)];
    state.currentReportId = report.id;
    persist();
    setToast("厂长审核已记录，报表归档生效");
  } catch (error) {
    setToast(`报表审核失败：${error.message}`, "danger");
  } finally {
    setLoading(false);
  }
}

async function exportCurrentReport(format) {
  const id = state.currentReportId || state.reports[0]?.id;
  if (!id) return setToast("请先生成报表再导出", "warning");
  try {
    await ensureApiSession();
    const url = `${state.api.baseUrl.replace(/\/$/, "")}/api/reports/${encodeURIComponent(id)}/export?format=${encodeURIComponent(format)}`;
    const response = await fetch(url, { headers: { authorization: `Bearer ${state.api.token}` } });
    if (!response.ok) throw new Error(`导出失败：${response.status}`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `sc-djp-report-${id}.${format === "pdf" ? "pdf" : "csv"}`;
    link.click();
    URL.revokeObjectURL(objectUrl);
    setToast("报表导出已开始");
  } catch (error) {
    setToast(`导出失败：${error.message}`, "danger");
  }
}

async function manualBackup() {
  if (state.dataSource !== "api") {
    state.data.backups.unshift({ id: `b${Date.now()}`, no: `BK${Date.now()}`, type: "手动", time: "2026-05-13 10:58", size: "129 MB", status: "成功", message: "手动备份完成" });
    persist();
    setToast("手动备份已完成");
    return;
  }
  setLoading(true);
  try {
    const backup = await apiWithSession("/api/backups", {
      method: "POST",
      body: JSON.stringify({ type: "manual" }),
    });
    state.data.backups.unshift(normalizeBackup(backup));
    persist();
    setToast("手动备份已完成");
  } catch (error) {
    setToast(`备份失败：${error.message}`, "danger");
  } finally {
    setLoading(false);
  }
}

async function restoreBackup(id) {
  state.modal = null;
  if (state.dataSource !== "api") {
    setToast("恢复任务已提交，恢复日志已记录", "warning");
    render();
    return;
  }
  setLoading(true);
  try {
    const backup = state.data.backups.find((item) => item.id === id);
    await apiWithSession("/api/backups/restore", {
      method: "POST",
      body: JSON.stringify({ backupId: id, confirm: "RESTORE", filePath: backup?.raw?.filePath }),
    });
    setToast("恢复任务已完成，正在刷新接口数据", "warning");
    await loadApiData();
  } catch (error) {
    setToast(`恢复失败：${error.message}`, "danger");
  } finally {
    setLoading(false);
  }
}

async function saveSettings(values) {
  Object.assign(state.data.settings, values, {
    normalBackfillDays: Number(values.normalBackfillDays),
    teamAuditHours: Number(values.teamAuditHours),
    supervisorAuditHours: Number(values.supervisorAuditHours),
    overtimeWeekend: Number(values.overtimeWeekend),
    downtimeRate: Number(values.downtimeRate),
  });
  if (state.dataSource === "api") {
    try {
      await Promise.all([
        apiWithSession("/api/settings", { method: "POST", body: JSON.stringify({ key: "backfill.normalDays", value: Number(values.normalBackfillDays), type: "number", description: "Normal backfill window in days" }) }),
        apiWithSession("/api/settings", { method: "POST", body: JSON.stringify({ key: "wage.overtime.weekend", value: Number(values.overtimeWeekend), type: "number", description: "Weekend overtime multiplier" }) }),
        apiWithSession("/api/settings", { method: "POST", body: JSON.stringify({ key: "wage.downtime.companyRate", value: Number(values.downtimeRate), type: "number", description: "Company downtime wage rate" }) }),
      ]);
    } catch (error) {
      persist();
      return setToast(`设置保存到本地，接口保存失败：${error.message}`, "warning");
    }
  }
  persist();
  setToast("系统参数已保存");
}

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "go") setPage(target.dataset.page);
  if (action === "go-record") setPage(target.dataset.page);
  if (action === "logout") {
    if (state.dataSource === "api" && state.api.token) {
      apiRequest("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
    state.currentUser = null;
    state.api.token = "";
    state.api.expiresAt = "";
    state.apiOnline = false;
    persist();
    render();
  }
  if (action === "fill-login") {
    const form = app.querySelector(".login-form");
    const hint = API_LOGIN_HINTS[target.dataset.username] || { username: target.dataset.username, password: "123456" };
    form.username.value = form.loginMode.value === "api" ? hint.username : target.dataset.username;
    form.password.value = form.loginMode.value === "api" ? hint.password : "123456";
  }
  if (action === "auth-mode") {
    state.authMode = target.dataset.mode || "login";
    render();
    if (state.authMode === "register") {
      loadRegisterOptions().then(() => {
        render();
        updateRegisterScopeVisibility();
      });
    }
  }
  if (action === "toggle-offline" || action === "cycle-network") cycleNetworkMode();
  if (action === "sync-now") {
    syncQueuedRecords();
  }
  if (action === "refresh-api") {
    loadApiData();
  }
  if (action === "use-demo") {
    useDemoMode();
    render();
  }
  if (action === "open-modal") {
    state.modal = { type: target.dataset.modal, id: target.dataset.id, kind: target.dataset.kind };
    render();
  }
  if (action === "close-modal" && !event.target.closest("[data-modal-panel]")) {
    state.modal = null;
    render();
  }
  if (action === "close-modal" && target.tagName === "BUTTON") {
    state.modal = null;
    render();
  }
  if (action === "master-tab") {
    state.masterTab = target.dataset.tab;
    render();
  }
  if (action === "clear-filter") {
    state.filters[target.dataset.filter] = {};
    if (target.dataset.filter === "query") state.queryPage = 1;
    render();
  }
  if (action === "confirm-delete-master") {
    state.modal = { type: "confirm", message: "确认删除该基础资料？已被业务引用的数据将禁止删除。", confirmAction: "delete-master", kind: target.dataset.kind, id: target.dataset.id, danger: true };
    render();
  }
  if (action === "delete-master") deleteMaster(target.dataset.kind, target.dataset.id);
  if (action === "scan-order") scanOrder();
  if (action === "open-conflict") {
    state.modal = { type: "conflict", id: target.dataset.id };
    render();
  }
  if (action === "conflict-edit") {
    reopenConflictRecord(target.dataset.id);
  }
  if (action === "conflict-server") {
    keepServerConflictRecord(target.dataset.id);
  }
  if (action === "conflict-continue") {
    continueConflictRecord(target.dataset.id);
  }
  if (action === "save-draft") {
    const form = app.querySelector(".entry-form");
    const values = formData(form);
    const error = validateRecord(values);
    if (error) return showFieldError("entry-error", error);
    const row = buildRecord(values, "draft");
    state.data.records.unshift(row);
    if (state.networkMode !== "online") queueRecord(row, "pending", "草稿已保存到本机缓存");
    persist();
    setToast("草稿已保存");
  }
  if (action === "edit-record") setToast("已打开修改入口；正式接入后将回填原记录表单", "warning");
  if (action === "delete-record") {
    const row = state.data.records.find((item) => item.id === target.dataset.id);
    if (row && ["draft", "team_pending", "team_rejected", "supervisor_rejected"].includes(row.status)) {
      state.data.records = state.data.records.filter((item) => item.id !== row.id);
      persist();
      setToast("未审核记录已删除");
    }
  }
  if (action === "request-change") {
    const row = state.data.records.find((item) => item.id === target.dataset.id);
    if (row) {
      row.status = "change_pending";
      row.history.push({ time: "2026-05-13 10:55", user: state.currentUser.name, action: "发起修改申请", detail: "已生效数据需审批后修改" });
      persist();
      setToast("修改申请已提交");
    }
  }
  if (action === "toggle-approval") {
    if (target.checked) state.selectedApproval.add(target.dataset.id);
    else state.selectedApproval.delete(target.dataset.id);
  }
  if (action === "approve-one") approveRecords([target.dataset.id]);
  if (action === "batch-approve") {
    const ids = state.selectedApproval.size ? [...state.selectedApproval] : scopeRecords().filter(canApproveRecord).map((row) => row.id);
    approveRecords(ids);
  }
  if (action === "open-drawer") {
    state.drawer = { type: target.dataset.drawer, id: target.dataset.id };
    render();
  }
  if (action === "close-drawer") {
    state.drawer = null;
    render();
  }
  if (action === "query-page") {
    state.queryPage += Number(target.dataset.dir);
    render();
  }
  if (action === "report-type") {
    state.reportType = target.dataset.type;
    render();
  }
  if (action === "select-report") {
    state.currentReportId = target.dataset.id;
    persist();
    render();
  }
  if (action === "archive-report") generateReport();
  if (action === "director-approve-report") reviewCurrentReport();
  if (action === "export") exportData(target.dataset.kind);
  if (action === "print") {
    window.print();
  }
  if (action === "import-template") setToast("导入入口已就绪：正式接入后上传 Excel 模板并回显错误行", "warning");
  if (action === "manual-backup") manualBackup();
  if (action === "restore-backup") {
    state.modal = { type: "confirm", message: "恢复会覆盖当前数据，请确认已完成二次确认和操作授权。", confirmAction: "restore-confirm", id: target.dataset.id, danger: true };
    render();
  }
  if (action === "restore-confirm") restoreBackup(target.dataset.id);
  if (action === "reset-password") setToast("密码已重置为 123456，并要求首次登录修改", "warning");
  if (action === "toggle-user") {
    const user = state.users.find((item) => item.id === target.dataset.id);
    if (user) user.disabled = !user.disabled;
    persist();
    render();
  }
});

app.addEventListener("submit", async (event) => {
  const form = event.target;
  const action = form.dataset.action;
  if (!action) return;
  event.preventDefault();
  const values = formData(form);
  if (action === "login") {
    const errorEl = form.querySelector("[data-login-error]");
    errorEl.textContent = "";
    state.api.baseUrl = (values.apiBaseUrl || DEFAULT_API_BASE_URL).replace(/\/$/, "");
    state.loading = true;
    render();
    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: values.username, password: values.password }),
      });
      await enterWithAuthResult(result);
      return;
    } catch (error) {
      state.loading = false;
      state.apiOnline = false;
      state.apiError = error.message || "接口登录失败";
      render();
      showLoginError(`登录失败：${state.apiError}`);
      return;
    }
  }
  if (action === "register") {
    const errorEl = form.querySelector("[data-register-error]");
    errorEl.textContent = "";
    if (values.password.length < 6) return showFieldError("register-error", "密码至少需要 6 位。");
    if (values.password !== values.password2) return showFieldError("register-error", "两次密码不一致。");
    state.api.baseUrl = (values.apiBaseUrl || DEFAULT_API_BASE_URL).replace(/\/$/, "");
    state.loading = true;
    render();
    try {
      const result = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(toRegisterPayload(values)),
      });
      await enterWithAuthResult(result);
      return;
    } catch (error) {
      state.loading = false;
      state.apiOnline = false;
      state.apiError = error.message || "注册失败";
      render();
      showFieldError("register-error", `注册失败：${state.apiError}`);
      return;
    }
  }
  if (action === "submit-record") {
    const error = validateRecord(values);
    if (error) return showFieldError("entry-error", error);
    const row = buildRecord(values);
    state.data.records.unshift(row);
    const result = state.dataSource === "api"
      ? await submitRecordOnline(row)
      : { queued: state.networkMode !== "online" };
    if (state.dataSource !== "api" && state.networkMode === "offline") queueRecord(row, "pending", "无网暂存，等待联网同步");
    else if (state.dataSource !== "api" && state.networkMode === "weak") queueRecord(row, "retry", "弱网保护：已缓存，建议手动同步");
    persist();
    setToast(result.queued ? "已保存到待同步列表，联网后可同步" : "已提交到接口，等待班组长审核", result.queued ? "warning" : "success");
  }
  if (action === "master-filter") {
    state.filters.master = values;
    render();
  }
  if (action === "approval-filter") {
    state.filters.approval = values;
    render();
  }
  if (action === "query-filter") {
    state.filters.query = values;
    state.querySort = values.sort;
    state.queryPage = 1;
    render();
  }
  if (action === "save-master") saveMaster(form.dataset.kind, form.dataset.id, values);
  if (action === "reject-record") {
    if (!values.reason.trim()) return showFieldError("reject-error", "驳回原因不能为空。");
    await rejectRecord(form.dataset.id, values.reason.trim());
    state.modal = null;
    setToast("已驳回并记录原因", "warning");
  }
  if (action === "change-password") {
    if (values.password.length < 6) return showFieldError("password-error", "新密码至少 6 位。");
    if (values.password !== values.password2) return showFieldError("password-error", "两次密码不一致。");
    const user = state.users.find((item) => item.id === state.currentUser.id);
    user.password = values.password;
    user.firstLoginRequired = false;
    state.currentUser.firstLoginRequired = false;
    state.modal = null;
    persist();
    setToast("密码已修改");
  }
  if (action === "save-user") {
    const exists = state.users.find((item) => item.username === values.username && item.id !== form.dataset.id);
    if (exists) return showFieldError("user-error", "账号已存在。");
    if (form.dataset.id) {
      Object.assign(state.users.find((item) => item.id === form.dataset.id), values, { firstLoginRequired: values.firstLoginRequired === "true" });
    } else {
      state.users.push({ id: `u${Date.now()}`, ...values, firstLoginRequired: values.firstLoginRequired === "true", disabled: false });
    }
    state.modal = null;
    persist();
    setToast("用户已保存");
  }
  if (action === "save-settings") saveSettings(values);
});

function showLoginError(message) {
  const errorEl = app.querySelector("[data-login-error]");
  if (errorEl) errorEl.textContent = message;
}

app.addEventListener("input", (event) => {
  if (event.target.matches("[data-register-role]")) {
    updateRegisterScopeVisibility();
    return;
  }
  if (!event.target.closest(".entry-form")) return;
  updateEntryCalc();
});

function showFieldError(name, message) {
  const el = app.querySelector(`[data-${name}]`);
  if (el) el.textContent = message;
}

function updateRegisterScopeVisibility() {
  const form = app.querySelector(".register-form");
  if (!form) return;
  const role = form.role.value;
  form.querySelectorAll("[data-register-scope]").forEach((item) => {
    const scope = item.dataset.registerScope;
    const visible = (
      (scope === "workshop" && ["statistician", "workshop_manager"].includes(role)) ||
      (scope === "team" && role === "team_leader") ||
      (scope === "worker" && ["team_leader", "worker"].includes(role))
    );
    item.hidden = !visible;
    item.querySelectorAll("select, input").forEach((field) => {
      field.disabled = !visible;
      field.required = visible && field.name !== "workerId" ? true : role === "worker" && field.name === "workerId";
    });
  });
}

async function scanOrder() {
  const form = app.querySelector(".entry-form");
  if (!form) return;
  const rawCode = form.scanCode.value.trim();
  const code = rawCode.toUpperCase();
  if (!code) return showFieldError("entry-error", "请先扫描或输入工单二维码。");
  const parts = Object.fromEntries(
    code
      .split(/[;,\n]/)
      .map((part) => part.trim().split(/[=:]/).map((value) => value.trim()))
      .filter((pair) => pair.length === 2 && pair[0])
  );
  const worker = state.data.workers.find((item) => item.code === parts.WORKER || item.id.toUpperCase() === parts.WORKER);
  const process = state.data.processes.find((item) => item.code.toUpperCase() === parts.PROCESS || item.id.toUpperCase() === parts.PROCESS || code.includes(item.code.toUpperCase().replace("-", "")));
  if (worker) form.workerId.value = worker.id;
  if (process) form.processId.value = process.id;
  if (parts.SHIFT) form.shift.value = parts.SHIFT;
  if (!process && code.includes("P102")) {
    const fallback = state.data.processes.find((item) => item.code.replace(/[^A-Z0-9]/gi, "").toUpperCase().includes("P102") || item.id === "p2");
    if (fallback) form.processId.value = fallback.id;
  }
  if (!process && code.includes("P201")) {
    const fallback = state.data.processes.find((item) => item.code.replace(/[^A-Z0-9]/gi, "").toUpperCase().includes("P201") || item.id === "p3");
    if (fallback) form.processId.value = fallback.id;
  }
  if (!parts.SHIFT && code.includes("NIGHT")) form.shift.value = "夜班";
  showFieldError("entry-error", "");
  updateEntryCalc();
  setToast(worker || process ? "已根据二维码带出工人、工序和班次" : "已识别工单关键词，请核对表单");
}

function updateEntryCalc() {
  const form = app.querySelector(".entry-form");
  if (!form) return;
  const values = formData(form);
  const worker = byId("workers", values.workerId);
  const process = byId("processes", values.processId);
  const completed = Number(values.completedQty || 0);
  const qualified = Number(values.qualifiedQty || 0);
  const hours = Number(values.workHours || 0);
  const type = values.type;
  const isPiece = ["piece", "rework"].includes(type);
  const badQty = isPiece ? Math.max(0, completed - qualified) : 0;
  const wage = isPiece
    ? qualified * Number(process?.pieceUnitPrice || 0)
    : hours * Number(worker?.hourlyRate || 0) * (type === "overtime" ? state.data.settings.overtimeWeekday : type === "downtime" ? state.data.settings.downtimeRate : 1);
  const badEl = app.querySelector('[data-calc="badQty"]');
  const wageEl = app.querySelector('[data-calc="wage"]');
  if (badEl) badEl.textContent = badQty;
  if (wageEl) wageEl.textContent = money(wage);
}

async function saveMaster(kind, id, values) {
  const list = state.data[kind];
  const codeExists = list.find((item) => item.code === values.code && item.id !== id);
  if (codeExists) return showFieldError("master-error", "编号已存在，请重新输入。");
  const payload = toApiMasterPayload(kind, values, Boolean(id));
  if (kind === "processes" && state.dataSource !== "api") payload.workshopIds = [values.workshopId];
  if (kind === "workers") {
    payload.age = Number(payload.age);
    payload.pieceUnitPrice = Number(payload.pieceUnitPrice);
    payload.hourlyRate = Number(payload.hourlyRate);
  }
  if (kind === "teams") payload.memberCount = Number(payload.memberCount);
  if (kind === "processes") {
    payload.pieceUnitPrice = Number(payload.pieceUnitPrice);
    payload.standardHours = Number(payload.standardHours);
  }
  if (state.dataSource === "api") {
    try {
      const method = id ? "PUT" : "POST";
      const endpoint = id ? `/api/${kind}/${id}` : `/api/${kind}`;
      const saved = await apiWithSession(endpoint, { method, body: JSON.stringify(payload) });
      const normalized = normalizeMasterItem(kind, saved);
      if (id) Object.assign(list.find((item) => item.id === id), normalized);
      else list.push(normalized);
      state.modal = null;
      persist();
      setToast("基础资料已保存到接口");
      return;
    } catch (error) {
      return showFieldError("master-error", `接口保存失败：${error.message}`);
    }
  }
  if (id) {
    Object.assign(list.find((item) => item.id === id), payload);
  } else {
    list.push({ id: `${kind}-${Date.now()}`, ...payload });
  }
  state.modal = null;
  persist();
  setToast("基础资料已保存");
}

async function deleteMaster(kind, id) {
  if (state.dataSource === "api") {
    try {
      const removed = await apiWithSession(`/api/${kind}/${id}`, { method: "DELETE" });
      const normalized = normalizeMasterItem(kind, removed);
      const existing = state.data[kind].find((item) => item.id === id);
      if (existing) Object.assign(existing, normalized);
      state.data[kind] = state.data[kind].filter((item) => item.id !== id || normalized.status === "停用" || normalized.status === "离职");
      state.modal = null;
      persist();
      setToast("基础资料已删除或停用");
      render();
      return;
    } catch (error) {
      state.modal = null;
      setToast(`删除失败：${error.message}`, "danger");
      render();
      return;
    }
  }
  const blocked = {
    workers: state.data.records.some((row) => row.workerId === id),
    workshops: state.data.teams.some((row) => row.workshopId === id) || state.data.records.some((row) => row.workshopId === id),
    teams: state.data.workers.some((row) => row.teamId === id) || state.data.records.some((row) => row.teamId === id),
    processes: state.data.records.some((row) => row.processId === id),
  }[kind];
  if (blocked) {
    state.modal = null;
    return setToast("该资料已被业务引用，禁止物理删除，可改为停用/离职。", "danger");
  }
  state.data[kind] = state.data[kind].filter((item) => item.id !== id);
  state.modal = null;
  persist();
  setToast("已删除基础资料");
}

function toApiMasterPayload(kind, values, isUpdate) {
  const payload = { ...values };
  if (kind === "workshops") {
    payload.managerName = values.manager;
    payload.status = apiStatus(values.status);
    delete payload.manager;
  }
  if (kind === "teams") {
    payload.status = apiStatus(values.status);
    payload.memberCount = Number(values.memberCount || 0);
  }
  if (kind === "workers") {
    payload.gender = { 男: "male", 女: "female", 未知: "unknown" }[values.gender] || values.gender || "unknown";
    payload.wageType = { 计件: "piece", 计时: "hourly", 混合: "mixed" }[values.wageType] || values.wageType || "piece";
    payload.status = apiStatus(values.status, "worker");
    payload.age = Number(values.age);
    payload.pieceUnitPrice = Number(values.pieceUnitPrice);
    payload.hourlyRate = Number(values.hourlyRate);
    if (!isUpdate) delete payload.code;
  }
  if (kind === "processes") {
    payload.workshopIds = [values.workshopId].filter(Boolean);
    payload.status = apiStatus(values.status);
    payload.pieceUnitPrice = Number(values.pieceUnitPrice);
    payload.standardHours = Number(values.standardHours);
    delete payload.workshopId;
  }
  return payload;
}

function normalizeMasterItem(kind, item) {
  if (kind === "workshops") return normalizeApiWorkshop(item);
  if (kind === "teams") return normalizeApiTeam(item);
  if (kind === "workers") return normalizeApiWorker(item);
  if (kind === "processes") return normalizeApiProcess(item);
  return item;
}

render();
