# 温新公寓 · AI+社区治理

PC 端 Web 应用（住户端 / 网格端分离），源码在 [`web/`](web/)。

## 朋友如何部署

### 方式一：Docker（推荐）

1. 安装 [Docker Desktop](https://www.docker.com/products/docker-desktop/) 并启动  
2. 进入项目：

```bash
cd web
docker compose up --build -d
```

3. 浏览器打开 http://localhost:8080

### 方式二：Node.js

需 Node.js 18+：

```bash
cd web
npm install
npm run build
npm run preview
```

浏览器打开 http://localhost:4173  

开发调试可用 `npm run dev`（默认 http://localhost:5173）。

### Windows 快捷方式

也可进入 `web/` 后双击 `start-demo.bat`。

## 登录说明

- 默认密码：`123456`
- 住户 / 网格分别登录，两端不互通
- 账号可在「用户管理」中维护

更细说明见 [`web/README.md`](web/README.md)。
