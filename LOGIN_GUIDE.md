# 登录功能说明

## 登录方式

### 1. 自动登录（应用启动时）

小程序启动时会自动执行登录：
- 如果已有 token，会验证 token 是否有效
- 如果没有 token，会自动执行静默登录（获取 openid）

### 2. 手动登录（"我的"页面）

如果未登录，可以在"我的"页面点击"立即登录"按钮：

1. 进入"我的"页面
2. 如果显示"未登录"，会显示"立即登录"按钮
3. 点击按钮后：
   - 会尝试获取用户信息（需要用户授权）
   - 如果用户拒绝授权，会使用静默登录
   - 登录成功后会自动刷新页面数据

## 登录流程

```
用户打开小程序
    ↓
检查是否有 token
    ↓
有 token → 验证 token → 有效：使用现有登录状态
                   无效：重新登录
    ↓
无 token → 执行登录
    ↓
获取微信 code
    ↓
发送到服务器换取 openid
    ↓
服务器返回 JWT token
    ↓
保存 token 和用户信息
    ↓
登录完成
```

## 登录状态检查

### 需要登录的功能

以下功能需要登录才能使用：
- **画鱼并保存**：保存小鱼到服务器
- **查看我的小鱼**：查看自己创建的所有小鱼
- **充值体力**：为小鱼充值延长存活时间
- **重命名小鱼**：修改小鱼名称

### 未登录时的提示

- **画鱼页面**：保存时会提示"需要登录"，可以跳转到"我的"页面登录
- **我的页面**：显示"未登录"和"立即登录"按钮

## 用户信息获取

### 静默登录
- 不需要用户授权
- 只能获取 openid
- 用户昵称和头像显示为默认值

### 授权登录
- 需要用户点击授权
- 可以获取用户昵称和头像
- 使用 `wx.getUserProfile()` 获取

## 常见问题

### 1. 登录失败："请配置微信小程序 AppID 和 Secret"

**原因**：服务器未配置微信小程序 AppID 和 Secret

**解决**：
1. 在微信公众平台获取 AppID 和 AppSecret
2. 在 `server/.env` 文件中配置：
   ```env
   WX_APPID=你的AppID
   WX_SECRET=你的AppSecret
   ```
3. 重启服务器

### 2. 登录失败："网络错误"

**原因**：无法连接到服务器

**解决**：
- 检查服务器是否运行
- 检查 `app.js` 中的 `serverUrl` 配置是否正确
- 检查网络连接

### 3. 用户拒绝授权

**说明**：用户拒绝授权后，仍然可以使用静默登录，只是无法获取用户昵称和头像

**解决**：可以稍后在"我的"页面再次点击"立即登录"按钮尝试授权

### 4. Token 失效

**说明**：Token 有效期 30 天，过期后需要重新登录

**解决**：应用会自动检测 token 是否有效，失效时会自动重新登录

## 登录状态管理

### 存储位置
- Token：`wx.getStorageSync('token')`
- 用户信息：`wx.getStorageSync('userInfo')`
- 全局数据：`app.globalData.token` 和 `app.globalData.userInfo`

### 清除登录状态

如果需要退出登录，可以调用：
```javascript
wx.removeStorageSync('token')
wx.removeStorageSync('userInfo')
// 然后重新登录
```

## 开发调试

### 检查登录状态

在微信开发者工具的控制台中：
```javascript
// 检查 token
console.log(wx.getStorageSync('token'))

// 检查用户信息
console.log(wx.getStorageSync('userInfo'))

// 检查全局数据
const app = getApp()
console.log(app.globalData.token)
console.log(app.globalData.userInfo)
```

### 测试登录

1. 清除登录状态：
   ```javascript
   wx.removeStorageSync('token')
   wx.removeStorageSync('userInfo')
   ```

2. 重新打开小程序，应该会自动登录

3. 或者进入"我的"页面，点击"立即登录"按钮

