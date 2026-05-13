# 生产厂工人工作量统计软件前端

这是一个无构建依赖的浏览器端实现，入口为 `index.html`。直接用 Chrome、Edge 或 Firefox 打开即可运行。默认 API 地址为 `http://localhost:3000`，接口不可用时会明确切换为演示数据。

## 已覆盖页面

- 登录、退出、首次登录改密提示
- 首页待办、统计概览、车间汇总和异常提醒
- 基础资料：工人、车间、班组、工序维护，含筛选、导入/导出入口、唯一性校验和引用删除限制
- 工作量录入：计件、计时、加班、停工、培训、返工，含扫码带出、离线缓存状态、字段校验、草稿和提交
- 审核中心：班组长初审、车间主管终审、批量通过、驳回原因、审核追溯
- 查询追溯：多条件筛选、分页、排序、导出和打印入口
- 统计分析：车间、工人维度汇总，趋势、效率、不合格率展示
- 报表管理：日报、周报、月报、年报、专项报表预览，Excel/PDF/打印/归档入口
- 权限菜单：用户、角色、数据范围、菜单可见矩阵
- 系统设置：审核时效、补录、工资、提醒、备份恢复和日志

## 演示账号

所有账号默认密码均为 `123456`。

| 账号 | 角色 |
| --- | --- |
| admin | 系统管理员 |
| director | 生产厂长 |
| stat | 统计人员 |
| manager01 | 车间主管 |
| leader01 | 班组长 |
| worker01 | 一线工人 |

## 接口联调账号

先启动后端：

```powershell
cd D:\SC-DJP\worker-stats-api
npm start
```

登录页选择“优先接口”，API 地址保留 `http://localhost:3000`。

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| admin | Admin@123456 | 系统管理员 |
| manager01 | Manager@123456 | 车间主管 |
| stat01 | Stat@123456 | 统计人员 |
| leader0101 | Leader@123456 | 班组长 |
| worker0101002 | Worker@123456 | 一线工人 |

## 后端对接说明

`src/app.js` 已增加统一 API adapter：保存 token、统一请求头、接口错误提示、loading 状态、401 清 token 并回到演示数据。

- 已接入：`POST /api/auth/login`、`POST /api/auth/logout`、`GET /api/auth/me`
- 已接入：`GET/POST/PUT/DELETE /api/workshops|teams|workers|processes`
- 已接入：`GET/POST/PATCH /api/work-records` 及两级审核 `team-review`、`workshop-review`
- 已接入：`GET/POST /api/reports`、`POST /api/reports/:id/review`、`GET /api/reports/:id/export`
- 已接入：`GET/POST /api/backups`、`POST /api/backups/restore`、`GET/POST /api/settings`、`GET /api/audit-logs`
- 已保留：本地演示数据、离线/弱网队列和 CSV 导出 fallback

## 未接入清单

- 用户新增、改密、重置密码、禁用启用仍为前端演示态；当前后端未提供用户管理 REST 接口。
- 工资专用明细接口未提供；页面仍由已生效工作量记录聚合展示。
- 报表 HTML/JSON 样表预览接口未提供；页面使用前端预览，文件导出走后端接口。
