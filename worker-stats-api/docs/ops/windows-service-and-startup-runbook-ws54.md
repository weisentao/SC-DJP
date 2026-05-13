# Windows 服务化、一键启动与端口巡检专项（WS-54）

## 1. 适用范围

- 项目根目录：`D:\SC-DJP`
- 后端：`D:\SC-DJP\worker-stats-api`
- 前端：`D:\SC-DJP\frontend`
- 目标环境：Windows Server 2019/2022（内网）

## 2. 服务与启动模型

### 2.1 推荐生产模式（服务化）

- 前端：使用 IIS 托管静态站点（服务：`W3SVC`）。
- 后端：使用 NSSM 托管 Node 进程（服务：`WorkerStatsApi`）。
- MySQL：官方 Windows 服务（默认：`MySQL80`）。

### 2.2 过渡模式（脚本启动）

在服务尚未全部落地时，可用脚本统一启停：

- 启动：`ops\scripts\Start-Stack.ps1`
- 停止：`ops\scripts\Stop-Stack.ps1`
- 重启：`ops\scripts\Restart-Stack.ps1`

说明：
- 脚本优先启动/停止 Windows 服务；服务不存在时，后端回退为前台进程模式（写入 PID 文件）。
- 前端若未配置 IIS，仅做目录存在性检查并输出提示，不强行拉起临时静态服务。

## 3. 服务化落地步骤

### 3.1 安装后端服务（NSSM）

执行：

```powershell
powershell -ExecutionPolicy Bypass -File D:\SC-DJP\worker-stats-api\ops\scripts\Install-WorkerStatsApiService.ps1
```

默认行为：
- 服务名：`WorkerStatsApi`
- 启动命令：`node src/server.js`
- 工作目录：`D:\SC-DJP\worker-stats-api`
- 服务日志：`D:\worker-stats\logs\app\api-stdout.log`、`api-stderr.log`
- 启动类型：`Automatic`

### 3.2 前端服务化（IIS）

建议：
- IIS 站点物理路径指向 `D:\SC-DJP\frontend`
- 仅内网监听（80/443）
- 开启 IIS 日志，日志目录纳入本规范第 5 章

### 3.3 MySQL 服务

- 服务名默认 `MySQL80`
- 启动类型 `Automatic`
- 账号最小权限原则，不使用 Administrator

## 4. 一键启停命令

```powershell
# 启动整栈（MySQL -> 前端/IIS -> 后端）
powershell -ExecutionPolicy Bypass -File D:\SC-DJP\worker-stats-api\ops\scripts\Start-Stack.ps1

# 停止整栈（后端 -> 前端/IIS -> MySQL）
powershell -ExecutionPolicy Bypass -File D:\SC-DJP\worker-stats-api\ops\scripts\Stop-Stack.ps1

# 重启整栈
powershell -ExecutionPolicy Bypass -File D:\SC-DJP\worker-stats-api\ops\scripts\Restart-Stack.ps1
```

## 5. 端口巡检清单

脚本：`ops\scripts\Test-PortAndAccess.ps1`

### 5.1 启动前巡检

- [ ] 3000（后端）未被非目标进程占用
- [ ] 3306（MySQL）服务端口正常
- [ ] 80/443（前端/IIS）按部署计划开放

### 5.2 启动后巡检

- [ ] `MySQL80` 服务状态：`Running`
- [ ] `WorkerStatsApi` 服务状态：`Running`（或 PID 进程存活）
- [ ] 端口监听：3000 / 3306 / 80 / 443（按实际模式）
- [ ] 本机连通：`127.0.0.1:3000`、`127.0.0.1:3306`
- [ ] 内网访问：`http(s)://<内网IP或域名>` 可访问前端
- [ ] 前端到后端接口链路可达（建议登录接口 smoke）

### 5.3 常用人工巡检命令

```powershell
Get-NetTCPConnection -State Listen | Where-Object LocalPort -in 80,443,3000,3306 |
  Select-Object LocalAddress,LocalPort,OwningProcess

Get-Service MySQL80,WorkerStatsApi,W3SVC -ErrorAction SilentlyContinue |
  Select-Object Name,Status,StartType
```

## 6. 日志目录规范

统一根目录：`D:\worker-stats\logs`

### 6.1 应用日志

- `D:\worker-stats\logs\app\api-stdout.log`
- `D:\worker-stats\logs\app\api-stderr.log`
- `D:\worker-stats\logs\app\stack-control.log`（启停脚本日志）

### 6.2 数据库日志

- `D:\worker-stats\logs\mysql\error.log`
- `D:\worker-stats\logs\mysql\slow.log`（启用慢查询时）

### 6.3 前端/IIS日志

- `D:\worker-stats\logs\frontend\iis\`（建议将 IIS W3C 日志重定向到此）

### 6.4 运维脚本日志

- `D:\worker-stats\logs\ops\port-check.log`
- `D:\worker-stats\logs\backup\backup.log`
- `D:\worker-stats\logs\backup\restore.log`

### 6.5 留存与清理

- 服务运行日志：保留 90 天
- 巡检日志：保留 180 天
- 备份日志：与备份策略一致（>= 183 天）
- 建议通过计划任务按月压缩/清理历史日志

## 7. 环境变量基线（建议）

系统级变量（Machine）：
- `NODE_ENV=production`
- `PORT=3000`
- `HOST=127.0.0.1`（仅本机监听，配合反向代理）

若后续接入 MySQL：
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

## 8. 开机自启策略

- `MySQL80`：`Automatic`
- `W3SVC`：`Automatic`
- `WorkerStatsApi`：`Automatic`（NSSM 服务）
- 若使用计划任务兜底，应设置“系统启动时 + 失败重试”并记录审计

## 9. 内网访问验证步骤

1. 服务器本机验证：
   - `Test-NetConnection 127.0.0.1 -Port 3000`
   - `Test-NetConnection 127.0.0.1 -Port 3306`
2. 同网段客户端验证：
   - `http://<服务器内网IP>` 或 `https://<内网域名>`
3. 登录后基本链路验证：
   - 前端登录
   - 读取至少一个统计/列表接口
4. 记录验证结果到上线检查单

## 10. 当前已知限制（2026-05-13）

- `frontend` 当前为静态原型目录，尚未看到完整构建产物与反向代理配置清单；IIS 绑定需在联调阶段补齐。
- `worker-stats-api` 当前默认端口为 `3000`，如改为 `8080` 需同步脚本参数与巡检清单。
