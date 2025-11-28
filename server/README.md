# 后端服务说明

## 环境配置

在 `server` 目录下创建 `.env` 文件，配置以下内容：

```env
# 服务器配置
PORT=3000

# JWT密钥（请修改为强密码）
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# 微信小程序配置（必填）
WX_APPID=your-wechat-appid
WX_SECRET=your-wechat-secret

# 微信支付配置（可选，用于实际支付功能）
WX_PAY_MCHID=your-merchant-id
WX_PAY_KEY=your-pay-key
```

**注意**：SQLite 数据库文件会自动创建在 `server/database.db`，无需配置数据库连接。

## 安装和运行

```bash
# 安装依赖
npm install

# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

## 数据库

项目使用 **SQLite** 作为数据库，无需安装和配置数据库服务。

- 数据库文件位置：`server/database.db`
- 首次启动时自动创建数据库和表结构
- 数据自动保存（每30秒 + 进程退出时）
- 备份：直接复制 `database.db` 文件即可

## API 文档

### 认证接口

#### POST /api/auth/login
微信登录接口

**请求参数：**
```json
{
  "code": "微信登录code"
}
```

**返回：**
```json
{
  "success": true,
  "token": "JWT token",
  "userInfo": {
    "_id": "用户ID",
    "nickName": "昵称",
    "avatarUrl": "头像URL"
  }
}
```

### 鱼相关接口

#### POST /api/fish/create
创建鱼（需要上传图片）

**请求：** multipart/form-data
- fishImage: 图片文件
- name: 鱼名称（可选）

#### GET /api/fish/list
获取所有鱼（鱼缸）

#### GET /api/fish/my
获取我的鱼

#### GET /api/fish/detail?id={fishId}
获取鱼详情

#### POST /api/fish/rename
重命名鱼

**请求参数：**
```json
{
  "fishId": "鱼ID",
  "name": "新名称"
}
```

#### POST /api/fish/recharge
充值体力

**请求参数：**
```json
{
  "fishId": "鱼ID",
  "amount": 1.00
}
```

### 用户接口

#### GET /api/user/stats
获取用户统计信息

## 定时任务

系统会自动执行以下定时任务：

1. **每天 00:00**：执行大鱼吃小鱼逻辑
2. **每天 00:00**：更新所有鱼的体力（每小时消耗1点）
3. **每 6 小时**：检查并升级符合条件的鱼

## 注意事项

1. 生产环境请修改 JWT_SECRET 为强密码
2. 图片存储目前使用本地存储，生产环境建议使用云存储
3. 微信支付接口为演示版本，实际部署需要接入微信支付统一下单接口

