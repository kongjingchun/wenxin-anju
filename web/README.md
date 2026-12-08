# 温新公寓 · AI+社区治理

住户端 / 网格端分离的静态 Web 应用。数据保存在浏览器 `localStorage`，无需后端。

## 换电脑怎么跑（推荐顺序）

### 方式一：Docker（最稳）

需已安装并**启动** [Docker Desktop](https://www.docker.com/products/docker-desktop/)（托盘图标正常运行后再执行命令）。

```bash
cd web
docker compose up --build -d
```

浏览器打开：http://localhost:8080

停止：

```bash
docker compose down
```

Windows 也可双击 `start-demo.bat`：优先 Docker，否则自动退回 Node 预览。

### 方式二：本机 Node

需 Node.js 18+。

```bash
cd web
npm install
npm run dev
```

开发地址：http://localhost:5173

生产预览：

```bash
npm run build
npm run preview
```

预览地址：http://localhost:4173

### 方式三：只拷贝构建产物

在有 Node 的机器上执行 `npm run build`，把 `dist/` 目录拷到目标电脑，用任意静态服务器打开，例如：

```bash
npx --yes serve dist -p 8080
```

不推荐双击 `index.html`（`file://` 下路由不稳定）。

## 登录说明

首次打开进入 `/login`。默认密码：`123456`。

- 住户：可选择张明 / 李婉 / 王磊，或账号 `zhangming`（仅住户功能）
- 网格：选择陈芳，或账号 `grid`（仅网格功能）

两端登录后**不能互相切换**；要看另一端请先退出再登录。未登录会跳回登录页。

## 建议操作路径

1. 登录住户 → 诉求：提交一条环境/充电/安全类诉求，查看自动回执。
2. 退出后登录网格 → 事件处置：对该单完成「核查 → AI 分级 → 按级处置 → 回访归档」。
3. 可再走：安全签署 5 秒倒计时、车辆备案审核、公益积分审核；网格端可看作息未诉先办预警。

## 恢复数据

页面右上角「恢复数据」可恢复业务初始数据（保留当前登录态）。
