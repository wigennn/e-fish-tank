# 本地启动指南

## ✅ 已完成的步骤

1. ✅ 后端依赖已安装
2. ✅ 创建了 `.env` 配置文件
3. ✅ 创建了 `uploads` 目录
4. ✅ 修改了 `app.js` 中的 `serverUrl` 为 `http://localhost:3000`
5. ✅ 后端服务已启动（后台运行）

## ⚠️ 需要配置的步骤

### 1. 配置微信小程序 AppID（必填，用于登录功能）

**注意**：项目使用 **SQLite** 数据库，无需安装 MongoDB 或其他数据库服务。数据库文件会自动创建在 `server/database.db`。

如果你有微信小程序账号：

1. 在微信公众平台获取 AppID 和 AppSecret
2. 修改 `server/.env` 文件：
```env
WX_APPID=你的AppID
WX_SECRET=你的AppSecret
```

**如果没有微信小程序账号**，可以暂时跳过登录功能，或者使用测试模式。

### 3. 启动后端服务

如果服务没有自动启动，手动启动：

```bash
cd server
npm start
# 或开发模式（自动重启）
npm run dev
```

服务启动后，你应该看到：
```
SQLite database initialized successfully
Server is running on port 3000
```

### 4. 启动小程序

1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择项目根目录：`/Users/viking/workspace/codes/github/e-fish-tank`
4. 填入你的 AppID（如果没有，可以选择"测试号"）
5. 点击"编译"

### 5. 配置小程序网络权限

在微信开发者工具中：
1. 点击右上角"详情"
2. 勾选"不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书"
   - 这样可以在开发环境中访问 `http://localhost:3000`

## 🔍 验证服务是否正常运行

### 检查后端服务

打开浏览器访问：http://localhost:3000/api/auth/login

如果看到错误信息（这是正常的，因为需要POST请求），说明服务已启动。

或者使用 curl 测试：
```bash
curl http://localhost:3000/api/auth/login -X POST -H "Content-Type: application/json" -d '{"code":"test"}'
```

### 检查数据库

查看后端服务日志，应该看到：
```
SQLite database initialized successfully
```

数据库文件会自动创建在 `server/database.db`。如果文件不存在，服务启动时会自动创建。

## 🐛 常见问题

### 问题1：数据库初始化失败

**错误信息：** `Database initialization error`

**解决方案：**
- 检查 `server/database.db` 文件权限
- 确保 `server` 目录有写权限
- 如果数据库文件损坏，可以删除 `server/database.db`，服务重启时会自动创建新数据库

### 问题2：端口 3000 已被占用

**解决方案：**
```bash
# 查找占用端口的进程
lsof -i :3000

# 杀死进程或修改 server/.env 中的 PORT
PORT=3001
```

### 问题3：小程序无法连接服务器

**解决方案：**
- 确保后端服务正在运行
- 检查 `app.js` 中的 `serverUrl` 是否为 `http://localhost:3000`
- 在微信开发者工具中勾选"不校验合法域名"

### 问题4：图片上传失败

**解决方案：**
- 确保 `server/uploads` 目录存在且有写权限
- 检查文件大小（当前限制为 5MB）

## 📝 下一步

1. ✅ 确保后端服务运行在 http://localhost:3000（SQLite 数据库会自动创建）
2. ✅ 配置微信小程序 AppID 和 Secret
3. ✅ 在微信开发者工具中打开小程序
4. ✅ 开始测试画鱼功能！

## 🎮 测试流程

1. **画鱼**：进入"画鱼"页面，绘制一条小鱼并保存
2. **查看鱼缸**：进入"鱼缸"页面，查看所有小鱼
3. **查看详情**：点击小鱼查看详情
4. **充值测试**：在详情页面测试充值功能（需要配置微信支付）

---

**提示**：如果遇到任何问题，请查看后端服务的控制台输出，那里会有详细的错误信息。

