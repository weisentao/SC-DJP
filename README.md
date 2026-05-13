# SC-DJP 生产厂工人工作量统计软件

SC-DJP 是一个面向生产厂的一期工作量统计系统，包含前端页面、Node.js 后端接口、测试用例、运维脚本和项目交付文档。

## 项目结构

| 路径 | 说明 |
| --- | --- |
| `frontend/` | 浏览器端前端页面，入口为 `index.html`，可直接用 Chrome、Edge 或 Firefox 打开。 |
| `worker-stats-api/` | Node.js 后端接口服务，包含认证、基础资料、工作量、审核、统计、报表、备份等模块。 |
| `生产厂工人工作量统计软件项目文档/` | 需求、架构、实施、验收、培训、操作手册和交付清单。 |

## 运行要求

- Node.js 20 或以上
- Windows PowerShell

## 启动后端

```powershell
cd .\worker-stats-api
npm test
npm start
```

默认地址：`http://localhost:3000`

后端仅使用 Node.js 内置模块，不需要安装第三方依赖。运行数据默认写入 `worker-stats-api/data/db.json`，该文件不会提交到 Git。

## 打开前端

直接打开：

```text
frontend/index.html
```

前端默认 API 地址为 `http://localhost:3000`。接口不可用时会切换为演示数据。

## 测试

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

## 文档

项目文档索引见：

```text
生产厂工人工作量统计软件项目文档/README.md
```

## 提交说明

仓库会提交源码、测试、运维脚本、示例配置和项目文档。以下内容默认不提交：

- `.env` 等本地配置和密钥文件
- `*.log` 日志文件
- 后端运行数据库 `worker-stats-api/data/*.json`
- 备份、导出和临时复测目录
