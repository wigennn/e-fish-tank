# 微信登录接入指南

## ✅ 已完成的功能

1. **微信登录接口** (`/api/auth/login`)
   - 使用 code 换取 openid
   - 自动创建或查找用户
   - 返回 JWT token

2. **用户信息更新** (`/api/auth/updateUserInfo`)
   - 更新昵称和头像

3. **获取用户信息** (`/api/auth/userInfo`)
   - 获取当前登录用户信息

4. **小程序端登录流程**
   - 自动登录（静默登录）
   - 用户信息获取和更新
   - Token 验证和刷新

## 📝 配置步骤

### 1. 获取微信小程序 AppID 和 Secret

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"开发" -> "开发管理" -> "开发设置"
3. 找到"开发者密钥(AppSecret)"，点击"生成"或"查看"
4. 复制 **AppID** 和 **AppSecret**

### 2. 配置服务器环境变量

编辑 `server/.env` 文件：

```env
# 微信小程序配置
WX_APPID=你的AppID
WX_SECRET=你的AppSecret

# JWT密钥（请修改为强密码）
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 3. 配置小程序 AppID

编辑 `project.config.json`：

```json
{
  "appid": "你的AppID"
}
```

### 4. 配置服务器域名（生产环境）

在微信公众平台配置：

1. 进入"开发" -> "开发管理" -> "开发设置"
2. 在"服务器域名"中配置：
   - **request合法域名**：`https://your-domain.com`
   - **uploadFile合法域名**：`https://your-domain.com`

**注意**：开发环境可以在微信开发者工具中勾选"不校验合法域名"

## 🔄 登录流程

### 小程序端

1. **自动登录**（应用启动时）
   ```javascript
   // app.js 中自动执行
   wx.login() -> 获取 code -> 发送到服务器 -> 获取 token
   ```

2. **获取用户信息**（可选）
   ```javascript
   // 需要用户授权时
   app.getUserProfile()
   ```

3. **使用 token**
   ```javascript
   // 所有需要认证的请求都携带 token
   wx.request({
     header: {
       'Authorization': 'Bearer ' + token
     }
   })
   ```

### 服务器端

1. **接收 code**
   - 验证 code 是否有效
   - 调用微信接口换取 openid

2. **用户管理**
   - 根据 openid 查找或创建用户
   - 如果提供了用户信息，更新用户信息

3. **生成 token**
   - 使用 JWT 生成 token
   - 返回给小程序端

## 📡 API 接口

### POST /api/auth/login

**请求参数：**
```json
{
  "code": "微信登录code",
  "userInfo": {
    "nickName": "用户昵称",
    "avatarUrl": "头像URL"
  }
}
```

**返回：**
```json
{
  "success": true,
  "token": "JWT token",
  "userInfo": {
    "_id": 1,
    "openId": "openid",
    "nickName": "用户昵称",
    "avatarUrl": "头像URL"
  }
}
```

### POST /api/auth/updateUserInfo

**需要认证：** 是

**请求参数：**
```json
{
  "nickName": "新昵称",
  "avatarUrl": "新头像URL"
}
```

### GET /api/auth/userInfo

**需要认证：** 是

**返回：**
```json
{
  "success": true,
  "userInfo": {
    "_id": 1,
    "openId": "openid",
    "nickName": "用户昵称",
    "avatarUrl": "头像URL",
    "totalRecharge": 0
  }
}
```

## 🧪 测试

### 1. 测试登录

在微信开发者工具中：
1. 打开小程序
2. 查看控制台，应该看到"登录成功"
3. 检查 `wx.getStorageSync('token')` 是否有值

### 2. 测试用户信息

```javascript
// 在小程序中调用
const app = getApp()
app.getUserProfile().then(userInfo => {
  console.log('用户信息:', userInfo)
})
```

### 3. 测试 API

```bash
# 测试登录接口（需要真实的 code）
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code":"test-code"}'
```

## ⚠️ 注意事项

1. **AppSecret 安全**
   - 不要将 AppSecret 提交到代码仓库
   - 使用环境变量存储
   - 生产环境使用安全的密钥管理服务

2. **Token 安全**
   - Token 有效期 30 天
   - 生产环境请修改 JWT_SECRET 为强密码
   - 考虑实现 token 刷新机制

3. **用户信息获取**
   - 新版本微信需要用户主动授权
   - 使用 `wx.getUserProfile()` 获取用户信息
   - 或使用 button 组件的 `open-type="getUserInfo"`

4. **开发环境**
   - 开发时可以在微信开发者工具中勾选"不校验合法域名"
   - 但生产环境必须配置合法域名

## 🐛 常见问题

### 1. "请配置微信小程序 AppID 和 Secret"

**原因**：`.env` 文件中未配置或配置错误

**解决**：检查 `server/.env` 文件，确保 `WX_APPID` 和 `WX_SECRET` 已正确配置

### 2. "微信登录失败: invalid appid"

**原因**：AppID 或 Secret 配置错误

**解决**：
- 检查 AppID 和 Secret 是否正确
- 确认 AppSecret 是否已生成
- 检查是否有空格或特殊字符

### 3. "获取 openid 失败"

**原因**：微信接口返回错误

**解决**：
- 检查网络连接
- 确认 code 是否有效（code 只能使用一次）
- 查看服务器日志获取详细错误信息

### 4. Token 验证失败

**原因**：Token 过期或无效

**解决**：
- 应用会自动重新登录
- 检查 JWT_SECRET 是否一致
- 确认 token 格式正确（Bearer token）

---

**配置完成后，重启服务器即可使用微信登录功能！** 🎉

