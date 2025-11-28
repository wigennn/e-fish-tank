# 快速启动指南

## 前置要求

1. **微信开发者工具**：下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. **Node.js**：版本 14+ 
3. **微信小程序账号**：在 [微信公众平台](https://mp.weixin.qq.com/) 注册小程序

**注意**：项目使用 **SQLite** 数据库，无需安装 MongoDB 或其他数据库服务。

## 步骤 1：配置后端服务

1. 进入 `server` 目录：
```bash
cd server
```

2. 安装依赖：
```bash
npm install
```

3. 创建 `.env` 文件：
```bash
cp .env.example .env
# 编辑 .env 文件，填入微信小程序 AppID 和 Secret
```

4. 启动后端服务：
```bash
npm start
# 或开发模式
npm run dev
```

服务将在 `http://localhost:3000` 启动

## 步骤 2：配置小程序

1. 打开微信开发者工具

2. 选择"导入项目"，选择项目根目录

3. 在 `app.js` 中修改服务器地址：
```javascript
globalData: {
  userInfo: null,
  token: null,
  serverUrl: 'http://localhost:3000' // 开发环境
  // 或 'https://your-domain.com' // 生产环境
}
```

4. 在 `project.config.json` 中填入你的 AppID：
```json
{
  "appid": "your-appid"
}
```

5. 在微信公众平台配置服务器域名：
   - 开发 -> 开发管理 -> 开发设置 -> 服务器域名
   - 添加 `request合法域名`：`http://localhost:3000`（开发环境）
   - 添加 `uploadFile合法域名`：`http://localhost:3000`（开发环境）

## 步骤 3：运行小程序

1. 在微信开发者工具中点击"编译"

2. 首次运行会提示登录，需要：
   - 在微信公众平台获取 AppID 和 Secret
   - 配置到后端的 `.env` 文件中

## 功能测试

### 1. 画鱼功能
- 进入"画鱼"页面
- 选择颜色和画笔大小
- 在画布上绘制
- 点击"保存小鱼"

### 2. 查看鱼缸
- 进入"鱼缸"页面
- 查看所有玩家的小鱼
- 点击小鱼查看详情

### 3. 充值体力
- 在鱼详情页面
- 点击"充值体力"
- 完成支付（演示版本）

### 4. 我的页面
- 查看自己创建的所有小鱼
- 查看统计信息

## 常见问题

### 1. 无法连接服务器
- 检查后端服务是否启动
- 检查 `app.js` 中的 `serverUrl` 配置
- 检查微信开发者工具的网络设置

### 2. 登录失败
- 检查 `.env` 文件中的 `WX_APPID` 和 `WX_SECRET` 是否正确
- 检查微信公众平台的小程序配置

### 3. 图片上传失败
- 检查 `server/uploads` 目录是否存在且有写权限
- 检查文件大小限制（当前为 5MB）

### 4. 数据库问题
- SQLite 数据库文件会自动创建在 `server/database.db`
- 如果数据库文件损坏，删除 `server/database.db`，服务重启时会自动创建新数据库
- 确保 `server` 目录有写权限

## 生产环境部署

### 后端部署

1. 使用 PM2 管理进程：
```bash
npm install -g pm2
pm2 start server/app.js --name e-fish-tank
```

2. 使用 Nginx 反向代理：
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

3. 配置 HTTPS（微信小程序要求）

### 小程序发布

1. 在微信开发者工具中点击"上传"
2. 在微信公众平台提交审核
3. 审核通过后发布

## 下一步

- [ ] 接入真实的微信支付
- [ ] 使用云存储（如腾讯云COS）存储图片
- [ ] 添加更多游戏功能
- [ ] 优化性能和用户体验
- [ ] 添加数据统计和分析

