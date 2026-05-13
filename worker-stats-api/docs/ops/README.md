# 运维交付说明

本目录为 WS-39 运维交付内容，覆盖以下验收项：

- 部署说明：`docs/ops/deployment-guide.md`
- 备份恢复说明：`docs/ops/backup-restore-guide.md`
- 上线检查清单：`docs/ops/go-live-checklist.md`
- 故障恢复方案：`docs/ops/disaster-recovery-rollback.md`

配套脚本：

- 自动备份：`ops/scripts/Invoke-Backup.ps1`
- 数据恢复：`ops/scripts/Invoke-Restore.ps1`
- 上线检查：`ops/scripts/Test-GoLiveReadiness.ps1`

配置模板：

- `ops/config/ops.env.example`

当前关键阻塞项（需研发关闭后再正式上线）：

1. `src/server.js` 已存在，可作为当前后端启动入口。
2. MySQL 持久化尚未接入，当前仍为 JSON 文件存储。

WS-54 新增交付：

- 服务化与一键启停专项：`docs/ops/windows-service-and-startup-runbook-ws54.md`
- 服务安装脚本：`ops/scripts/Install-WorkerStatsApiService.ps1`
- 一键启动脚本：`ops/scripts/Start-Stack.ps1`
- 一键停止脚本：`ops/scripts/Stop-Stack.ps1`
- 一键重启脚本：`ops/scripts/Restart-Stack.ps1`
- 端口巡检脚本：`ops/scripts/Test-PortAndAccess.ps1`
