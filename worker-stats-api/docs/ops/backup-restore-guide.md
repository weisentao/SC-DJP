# 备份恢复说明（本机 + NAS 双备份，保留 6 个月）

## 1. 目标与原则

- 备份目标：满足业务可恢复、审计可追溯、操作可执行。
- 双备份原则：每次备份同时落地到
  - 本机：`D:\worker-stats\backup\local`
  - NAS：`\\NAS01\worker-stats-backup`
- 保留策略：自动保留 183 天（约 6 个月），超期自动清理。
- 异常通知：邮件告警（备份失败/校验失败），短信告警（可选扩展）。

## 2. 备份对象

当前阶段（JSON 存储版本）必备：

1. 应用数据文件：`D:\worker-stats\data\jsondb\db.json`
2. 上传与导入导出文件：`D:\worker-stats\data\uploads`、`D:\worker-stats\data\exports`
3. 应用配置（脱敏后）：`D:\worker-stats\app\current\.env*`（必要时）
4. 运维脚本与任务定义：`D:\worker-stats\scripts`

MySQL 切换后新增：

1. 数据库逻辑备份（`mysqldump`）
2. 关键配置（`my.ini`）

## 3. 备份计划建议

- 每日增量/全量（当前 JSON 规模可按全量）：01:30
- 每周基线备份：周日 02:00
- 发版前强制手工备份：上线前 1 次

计划任务建议：

- 任务名：`WorkerStats-DailyBackup`
- 运行账号：`svc_worker_backup`
- 执行脚本：`ops/scripts/Invoke-Backup.ps1`

示例命令：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File D:\worker-stats\scripts\Invoke-Backup.ps1 \
  -BackupRoot D:\worker-stats\backup\local \
  -NasBackupRoot \\NAS01\worker-stats-backup \
  -SourcePaths D:\worker-stats\data\jsondb,D:\worker-stats\data\uploads,D:\worker-stats\data\exports \
  -RetentionDays 183
```

## 4. 恢复策略

### 4.1 恢复分级

- L1：单文件误删/误改（恢复单个文件）
- L2：应用数据损坏（恢复 `jsondb` + uploads/exports）
- L3：服务器故障（新机恢复：应用包 + 数据 + 配置 + 服务）

### 4.2 标准恢复步骤（JSON 版本）

1. 停止应用服务 `WorkerStatsApi`。
2. 选择恢复点（优先最近一次可校验成功的备份）。
3. 执行脚本 `Invoke-Restore.ps1`，恢复到 `D:\worker-stats\data`。
4. 核验文件完整性（SHA256 / 文件数量 / 时间戳）。
5. 启动服务并执行业务冒烟测试。
6. 记录恢复日志（时间、操作者、原因、结果）。

## 5. MySQL 版本恢复说明（切换后执行）

### 5.1 备份命令（示例）

```powershell
mysqldump -h 127.0.0.1 -u backup_user -p --single-transaction --routines --events worker_stats > D:\worker-stats\backup\local\mysql\worker_stats_20260513_013000.sql
```

### 5.2 恢复命令（示例）

```powershell
mysql -h 127.0.0.1 -u dba_ops -p worker_stats < D:\worker-stats\backup\local\mysql\worker_stats_20260513_013000.sql
```

## 6. 校验与演练要求

- 每天检查备份日志是否存在 `SUCCESS`。
- 每周至少一次抽样解压校验。
- 每月进行一次恢复演练（建议在测试机），并保留演练记录。
- 每季度执行一次“整机重建恢复演练”（从空机到服务可用）。

## 7. 恢复目标（建议）

- RPO（可接受数据丢失）：24 小时。
- RTO（恢复完成时间）：
  - L1：30 分钟内
  - L2：2 小时内
  - L3：4-8 小时内

## 8. 风险与控制

- NAS 不可达：本地备份照常执行并立刻邮件告警。
- 本地磁盘不足：提前阈值告警，备份前检查最小可用空间。
- 备份文件损坏：增加 SHA256 校验并抽样恢复。
- 误恢复：恢复脚本默认 `-WhatIf` 预演，生产执行需 `-ConfirmRestore`。

## 9. 关联脚本

- `ops/scripts/Invoke-Backup.ps1`
- `ops/scripts/Invoke-Restore.ps1`
