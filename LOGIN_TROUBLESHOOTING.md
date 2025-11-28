# 登录问题排查指南

## 当前问题：登录不了

## 快速诊断步骤

### 1. 检查服务器是否运行

```bash
cd server
ps aux | grep "node.*app.js" | grep -v grep
```

如果没有运行，启动服务器：
```bash
npm start
```

### 2. 测试登录接口

```bash
# 使用测试登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code":"test-code"}'
```

应该返回：
```json
{
  "success": true,
  "token": "...",
  "userInfo": {
    "nickName": "测试用户",
    ...
  },
  "isDev": true
}
```

### 3. 检查数据库

```bash
cd server
ls -la database.db
```

如果文件不存在或大小为0，删除后重启服务器：
```bash
rm database.db
npm start
```

### 4. 检查环境变量

```bash
cd server
cat .env | grep WX
```

## 常见问题和解决方案

### 问题1：数据库未初始化

**错误信息**：`Database not initialized` 或 `Cannot read properties of null`

**解决**：
1. 确保服务器已启动
2. 等待几秒让数据库初始化完成
3. 检查 `server/database.db` 文件是否存在
4. 如果不存在，重启服务器会自动创建

### 问题2：测试登录失败

**错误信息**：`创建测试用户失败`

**解决**：
1. 检查数据库文件权限
2. 删除 `server/database.db` 重新创建
3. 查看服务器日志获取详细错误

### 问题3：真实登录失败

**错误信息**：`微信登录失败: invalid code` 等

**解决**：
1. 使用测试登录（开发环境推荐）
2. 或配置正确的 AppID 和 Secret
3. 确保 code 是新的（重新打开小程序）

## 已实现的改进

### 1. 测试登录功能
- 使用 `test-code` 自动使用 mock 登录
- 无需配置 AppID 和 Secret
- 适合开发环境

### 2. 数据库初始化改进
- 自动等待数据库初始化
- 如果未初始化，会尝试同步加载
- 更好的错误提示

### 3. 错误处理增强
- 详细的错误信息
- 提供解决建议
- 自动降级到测试登录

## 立即测试

### 方法1：使用测试登录（推荐）

在小程序中，如果真实登录失败，系统会自动尝试测试登录。

或手动调用：
```javascript
const app = getApp()
app.loginWithCode('test-code')
```

### 方法2：重启服务器

```bash
cd server
# 停止当前服务器（Ctrl+C）
npm start
```

等待看到：
```
SQLite database initialized successfully
Database ready
Server is running on port 3000
```

### 方法3：检查日志

查看服务器控制台输出，应该看到：
- `SQLite database initialized successfully` - 数据库初始化成功
- `使用测试登录（开发模式）` - 使用测试登录
- 或具体的错误信息

## 验证登录是否成功

1. **检查 token**
   ```javascript
   // 在小程序控制台
   console.log(wx.getStorageSync('token'))
   ```

2. **检查用户信息**
   ```javascript
   // 在小程序控制台
   console.log(wx.getStorageSync('userInfo'))
   ```

3. **测试 API 调用**
   ```javascript
   // 在小程序中
   wx.request({
     url: 'http://localhost:3000/api/auth/userInfo',
     header: {
       'Authorization': 'Bearer ' + wx.getStorageSync('token')
     },
     success: (res) => {
       console.log('用户信息:', res.data)
     }
   })
   ```

## 如果仍然无法登录

1. **查看服务器日志**：检查控制台输出的详细错误
2. **检查网络**：确保小程序能访问 `http://localhost:3000`
3. **清除缓存**：删除 `server/database.db` 重新创建
4. **重启服务**：完全重启服务器

---

**提示**：开发环境强烈建议使用测试登录，避免频繁调用微信接口。

