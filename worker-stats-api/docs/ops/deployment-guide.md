# 部署说明（Windows Server + Node.js + MySQL）

## 1. 目标与范围

- 文档用途：用于厂区内网环境部署、上线前环境验收与运维交接。
- 适用版本基线：`worker-stats-api` 仓库（检查日期：2026-05-13）。
- 已确认约束（来自 Q038-Q044）：
  - 仅厂区本地部署，不使用公有云。
  - 仅内网访问，禁止厂外公网访问，不做公网映射。
  - 自动备份必须本机 + NAS 双备份。
  - 自动备份保留 6 个月（183 天）并自动清理。
  - 短信用于审核超时/异常数据/登录提醒。
  - 邮件用于报表推送/备份异常。

## 2. 当前代码基线与上线阻塞项

截至 2026-05-13 的仓库检查结果：

- 技术栈：Node.js（`package.json` 要求 `node >=20`）。
- 当前数据持久化：`src/store.js` 使用 `data/db.json`（JSON 文件存储）。
- `start` 脚本指向 `src/server.js`，但该文件当前缺失。

上线阻塞项（必须在正式发布前关闭）：

1. `src/server.js` 缺失，服务当前无法启动。
2. MySQL 数据库接入尚未落地（目前仍是 JSON 文件存储）。
3. 生产配置项（端口、数据库连接、SMTP、短信网关）尚未在应用层对接。

本运维包先交付“环境、规范、脚本、预案”，可立即用于服务器准备与上线前检查。

## 3. 推荐部署拓扑（内网）

```text
厂区PC/H5终端
    |
    | HTTPS 443（仅内网网段）
    v
[Windows Server 应用机]
  - Nginx/IIS 反向代理
  - Node.js API 服务（WorkerStatsApi）
  - MySQL 8.0 服务（同机或独立数据库机）
  - 本地备份目录 D:\worker-stats\backup\local
    |
    | SMB（内网）
    v
[NAS] \\NAS01\worker-stats-backup
```

## 4. 环境规格

最低建议：

- OS：Windows Server 2019/2022（64 位）。
- CPU：8 核。
- 内存：16 GB。
- 磁盘：500 GB SSD（系统盘与数据盘分离优先）。
- 网络：双网卡时仅业务网卡对内网开放；禁止公网入口。

推荐：

- CPU：16 核。
- 内存：32 GB。
- 磁盘：系统盘 200 GB + 数据盘 1 TB（备份单独卷优先）。

## 5. 目录与权限标准

建议统一目录：

```text
D:\worker-stats\
  app\
    releases\
    current\
  data\
    jsondb\
    uploads\
    exports\
  logs\
    app\
    backup\
  backup\
    local\
  secrets\
  scripts\
```

服务账号建议：

- `svc_worker_api`：仅运行 API 服务。
- `svc_worker_backup`：仅执行备份计划任务。

权限原则：

- 应用服务账号仅对 `app/ data/ logs/ backup/local` 有最小必要读写权限。
- 密码文件目录 `secrets` 仅管理员和备份账号可读。
- NAS 共享仅授予备份写入账号，禁止匿名访问。

## 6. MySQL 部署基线

### 6.1 安装与服务

- 版本：MySQL 8.0.x。
- 服务名建议：`MySQL80`。
- 启动方式：Windows 服务自动启动。
- 建议使用专用服务账号运行数据库服务，不使用管理员账号。

### 6.2 初始化参数建议

`my.ini` 关键建议：

- `character-set-server=utf8mb4`
- `collation-server=utf8mb4_0900_ai_ci`
- `sql_mode=STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION`
- `local_infile=0`
- `skip_name_resolve=1`

如果数据库与应用同机，建议：

- `bind-address=127.0.0.1`
- 仅本地连接数据库。

### 6.3 账号与权限分离

- 业务账号：`worker_app`（最小业务权限）。
- 备份账号：`backup_user`（仅备份所需权限）。
- 运维账号：`dba_ops`（仅授权到指定来源 IP）。
- `root` 账号禁止远程登录，仅本机管理。

## 7. 应用服务部署流程（标准版）

### 7.1 发布前准备

1. 在发布机生成版本包（含 `src/`、`package.json`、锁文件、配置模板）。
2. 将版本包上传至 `D:\worker-stats\app\releases\<版本号>`。
3. 执行依赖安装：`npm ci --omit=dev`。
4. 按生产参数填充配置文件（数据库、短信、SMTP、日志路径）。

### 7.2 Windows 服务托管（建议）

建议使用 `nssm` 托管 Node 服务：

```powershell
nssm install WorkerStatsApi "C:\Program Files\nodejs\node.exe" "D:\worker-stats\app\current\src\server.js"
nssm set WorkerStatsApi AppDirectory "D:\worker-stats\app\current"
nssm set WorkerStatsApi AppStdout "D:\worker-stats\logs\app\stdout.log"
nssm set WorkerStatsApi AppStderr "D:\worker-stats\logs\app\stderr.log"
```

注意：当前仓库缺失 `src/server.js`，上述步骤需在后端补齐后执行。

### 7.3 反向代理

- 对外（内网）统一暴露 443。
- API 实际进程端口仅本机监听（例如 127.0.0.1:8080）。
- 禁止直接暴露 Node 端口到内网大网段。

## 8. 网络与安全控制

- Windows 防火墙默认拒绝入站，仅放通：
  - 443（来源：厂区办公/车间网段）。
  - 3306（仅在数据库独立部署时放通，来源仅应用服务器 IP）。
- 禁止 NAT 端口映射、公网域名解析、公网反向代理。
- 管理端口（RDP/WinRM）仅堡垒机或指定运维网段可达。
- 登录失败锁定、强密码策略、审计日志必须开启。

## 9. 短信与邮件配置落地要求

- 短信：用于审核超时、异常数据、账号登录提醒。
- 邮件：用于报表推送、备份异常通知。

配置项（示例）：

- 短信：`SMS_PROVIDER`、`SMS_ACCESS_KEY`、`SMS_SECRET`、`SMS_SIGN`、`SMS_TEMPLATE_*`
- 邮件：`SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASS`、`SMTP_FROM`

上线前必须完成：

1. 真实通道连通性测试。
2. 告警收件人/收信组确认。
3. 失败重试和降级策略验证。

## 10. 上线准入条件（运维视角）

- 服务可启动并通过健康检查。
- 数据库连接正常，核心读写回归通过。
- 备份任务已注册并首轮执行成功（本地+NAS）。
- `ops/scripts/Test-GoLiveReadiness.ps1` 执行无 `FAIL`。
- 回滚包、回滚步骤、联系人已确认。

## 11. 关联文档

- `docs/ops/backup-restore-guide.md`
- `docs/ops/go-live-checklist.md`
- `docs/ops/disaster-recovery-rollback.md`
- `ops/scripts/Invoke-Backup.ps1`
- `ops/scripts/Invoke-Restore.ps1`
- `ops/scripts/Test-GoLiveReadiness.ps1`
