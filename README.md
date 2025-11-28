# 电子鱼缸游戏小程序

一款有趣的微信小程序游戏，用户可以自己画鱼并发布到共享鱼缸中，体验"大鱼吃小鱼"的游戏机制。

## 功能特性

### 核心功能
- 🎨 **画鱼功能**：用户可以在画布上自由绘制自己的小鱼
- 🐟 **共享鱼缸**：所有玩家画的鱼都会显示在公共鱼缸中
- ⚡ **体力系统**：每条鱼初始有3天体力，需要充值延长存活时间
- 📈 **等级系统**：体力增长到一定程度会自动升级
- 🦈 **大鱼吃小鱼**：每天系统会随机执行大鱼吃小鱼的游戏规则

### 游戏规则
1. **初始状态**：新创建的鱼有72点体力（3天），每小时消耗1点
2. **升级机制**：累计获得100点体力升1级，升级后最大体力增加
3. **充值系统**：1元 = 24小时 = 24点体力
4. **大鱼吃小鱼**：每天随机吃掉总鱼数的5%-10%，大鱼会吃掉比自己等级低的小鱼，并获得经验

## 项目结构

```
e-fish-tank/
├── pages/              # 小程序页面
│   ├── index/         # 首页
│   ├── draw/          # 画鱼页面
│   ├── tank/          # 鱼缸页面
│   ├── fish-detail/   # 鱼详情页面
│   └── my/            # 我的页面
├── server/            # 后端服务
│   ├── models/        # 数据模型
│   ├── routes/        # 路由
│   ├── services/      # 业务逻辑
│   └── middleware/   # 中间件
└── app.js             # 小程序入口
```

## 技术栈

### 前端
- 微信小程序框架
- Canvas API（画鱼功能）

### 后端
- Node.js + Express
- SQLite (sql.js) - 文件数据库，无需单独服务
- JWT 认证
- Multer（文件上传）
- Node-cron（定时任务）

## 安装和运行

### 前端（小程序）
1. 使用微信开发者工具打开项目
2. 配置 `app.js` 中的 `serverUrl` 为后端服务地址
3. 在微信公众平台配置小程序 AppID

### 后端服务
1. 进入 `server` 目录
2. 安装依赖：
```bash
npm install
```

3. 配置环境变量：
```bash
cp .env.example .env
# 编辑 .env 文件，填入微信小程序 AppID 和 Secret
```

4. 启动服务：
```bash
npm start
# 或开发模式
npm run dev
```

**重要**：必须配置 `WX_APPID` 和 `WX_SECRET` 才能使用登录功能。详见 [微信登录配置指南](WECHAT_LOGIN.md)

## 环境变量说明

在 `server/.env` 文件中配置：

- `PORT`: 服务器端口（默认3000）
- `JWT_SECRET`: JWT 密钥（请修改为强密码）
- `WX_APPID`: 微信小程序 AppID（必填）
- `WX_SECRET`: 微信小程序 Secret（必填）
- `WX_PAY_MCHID`: 微信支付商户号（可选）
- `WX_PAY_KEY`: 微信支付密钥（可选）

**注意**：SQLite 数据库文件会自动创建在 `server/database.db`，无需配置数据库连接。

## API 接口

### 认证
- `POST /api/auth/login` - 微信登录

### 鱼相关
- `POST /api/fish/create` - 创建鱼（上传图片）
- `GET /api/fish/list` - 获取所有鱼（鱼缸）
- `GET /api/fish/my` - 获取我的鱼
- `GET /api/fish/detail` - 获取鱼详情
- `POST /api/fish/rename` - 重命名鱼
- `POST /api/fish/recharge` - 充值体力

### 用户相关
- `GET /api/user/stats` - 获取用户统计信息

## 定时任务

- **每天 00:00**：执行大鱼吃小鱼逻辑
- **每天 00:00**：更新所有鱼的体力（每小时消耗1点）
- **每 6 小时**：检查并升级符合条件的鱼

## 数据库模型

### User（用户）
- openId: 微信 openId
- nickName: 昵称
- avatarUrl: 头像
- totalRecharge: 总充值金额

### Fish（鱼）
- ownerId: 主人ID
- name: 名称
- imageUrl: 图片地址
- level: 等级
- energy: 当前体力
- maxEnergy: 最大体力
- totalEnergy: 累计体力（用于升级）
- daysLeft: 剩余天数
- isAlive: 是否存活

### Transaction（交易）
- userId: 用户ID
- fishId: 鱼ID
- amount: 金额
- energyAdded: 增加的体力
- status: 状态

## 开发注意事项

1. **微信登录**：必须配置 `WX_APPID` 和 `WX_SECRET` 才能使用登录功能，详见 [微信登录配置指南](WECHAT_LOGIN.md)
2. **微信支付**：当前支付接口为演示版本，实际部署需要接入微信支付统一下单接口
3. **图片存储**：当前使用本地存储，生产环境建议使用云存储（如腾讯云COS）
4. **安全性**：生产环境需要加强JWT密钥、API限流等安全措施
5. **性能优化**：大量鱼的情况下需要考虑分页、缓存等优化
6. **数据库**：SQLite 适合中小型应用，数据量大时建议迁移到 PostgreSQL 或 MySQL

## 许可证

MIT License

