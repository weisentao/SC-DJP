# SC-DJP 生产厂工人工作量统计软件

![SC-DJP dashboard](docs/images/sc-djp-dashboard.png)

## 中文介绍

SC-DJP 是一套面向生产厂本地内网的一期工作量统计系统，覆盖工人工作量录入、班组长初审、车间主管终审、统计分析、报表归档、权限菜单、备份恢复和审计追溯等核心流程。

系统包含浏览器端前端、Node.js 后端接口、自动化测试、Windows 运维脚本和完整项目交付文档，适合用于生产车间的日常报工、审核闭环、工资核算辅助和上线验收资料归档。

## English Introduction

SC-DJP is a factory workload statistics system designed for local intranet deployment. It supports workload entry, two-level approval, production statistics, report archiving, role-based permissions, backup and restore, and audit traceability.

The repository includes a browser-based frontend, a Node.js API service, automated tests, Windows operations scripts, and delivery documentation. It is intended for workshop-level reporting, approval workflows, wage calculation support, and implementation acceptance.

## 功能亮点 / Highlights

- 工作量录入：计件、计时、加班、停工、培训、返工。
- 审核闭环：班组长初审、车间主管终审、驳回和追溯。
- 统计报表：车间、工人、趋势、质量、工资和归档报表。
- 移动场景：扫码录入、离线暂存、联网同步和冲突处理规则。
- 运维交付：备份恢复、上线检查、Windows 服务和验收文档。

## 项目结构 / Project Structure

| 路径 | 说明 |
| --- | --- |
| `frontend/` | 浏览器端前端页面，入口为 `index.html`。 |
| `worker-stats-api/` | Node.js 后端接口服务，包含认证、基础资料、工作量、审核、统计、报表、备份等模块。 |
| `生产厂工人工作量统计软件项目文档/` | 需求、架构、实施、验收、培训、操作手册和交付清单。 |

## 运行要求 / Requirements

- Node.js 20 或以上
- Windows PowerShell

## 启动后端 / Start API

```powershell
cd .\worker-stats-api
npm test
npm start
```

默认地址：`http://localhost:3000`

后端仅使用 Node.js 内置模块，不需要安装第三方依赖。运行数据默认写入 `worker-stats-api/data/db.json`，该文件不会提交到 Git。

## 打开前端 / Open Frontend

直接打开：

```text
frontend/index.html
```

前端默认 API 地址为 `http://localhost:3000`。接口不可用时会切换为演示数据。

也可以启动整合预览服务：

```powershell
cd .\worker-stats-api
$env:PORT="5002"
node .\src\review-server.js
```

然后访问：`http://localhost:5002`

## 测试 / Tests

后端测试：

```powershell
cd .\worker-stats-api
npm test
```

前端检查：

```powershell
cd .\frontend
npm test
```

## 文档 / Documentation

项目文档索引见：

```text
生产厂工人工作量统计软件项目文档/README.md
```

## 提交说明 / Git Notes

仓库会提交源码、测试、运维脚本、示例配置和项目文档。以下内容默认不提交：

- `.env` 等本地配置和密钥文件
- `*.log` 日志文件
- 后端运行数据库 `worker-stats-api/data/*.json`
- 备份、导出和临时复测目录
