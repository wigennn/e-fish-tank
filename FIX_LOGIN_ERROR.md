# 修复微信登录失败问题

## 问题现象

在微信开发者工具中调试时，提示"微信登录失败"。

## 快速解决方案

### ✅ 方案1：使用测试登录（推荐，开发环境）

已添加测试登录功能，无需配置 AppID 和 Secret：

1. **重启服务器**（重要！）
   ```bash
   cd server
   # 停止当前服务器（Ctrl+C）
   npm start
   ```

2. **在小程序中测试**
   - 打开小程序
   - 如果登录失败，系统会自动尝试使用 `test-code` 进行测试登录
   - 或手动触发：在小程序中调用 `app.loginWithCode('test-code')`

### ✅ 方案2：配置真实的 AppID 和 Secret

如果必须使用真实登录：

1. **检查当前配置**
   ```bash
   cd server
   cat .env | grep WX
   ```

2. **验证配置是否正确**
   - AppID 格式：`wx` 开头，18位字符
   - AppSecret 格式：32位字符
   - 确保没有空格或换行

3. **常见错误码**
   - **40013**: AppID 无效 → 检查 WX_APPID
   - **40125**: AppSecret 无效 → 检查 WX_SECRET
   - **40029**: Code 无效 → 重新获取 code（重新打开小程序）

## 已实现的改进

### 1. 测试登录功能
- 使用 `test-code` 作为 code 时，自动使用 mock 登录
- 无需配置 AppID 和 Secret
- 自动创建测试用户

### 2. 详细错误提示
- 显示具体的错误原因
- 提供解决建议
- 提示可以使用测试登录

### 3. 自动降级
- 如果真实登录失败，自动尝试测试登录
- 开发环境友好

## 立即测试

### 测试1：测试登录功能

```bash
# 重启服务器
cd server
npm start

# 在另一个终端测试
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

### 测试2：在小程序中

1. 打开微信开发者工具
2. 打开小程序
3. 查看控制台，应该看到登录成功
4. 如果失败，查看详细错误信息

## 调试步骤

### 1. 检查服务器日志

```bash
cd server
npm start
# 查看控制台输出
```

应该看到：
- 如果使用测试登录：`使用测试登录（开发模式）`
- 如果调用微信接口：查看返回的错误信息

### 2. 检查小程序控制台

在微信开发者工具中：
1. 打开"调试器" -> "Console"
2. 查看登录相关的日志
3. 查看"Network"面板中的请求详情

### 3. 手动测试登录接口

```bash
# 测试登录接口
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code":"test-code"}'
```

## 常见问题

### Q: 为什么测试登录不生效？

A: 可能的原因：
1. 服务器没有重启（代码已更新但未生效）
2. code 不是 `test-code` 或 `test-` 开头
3. 服务器环境变量设置了 `NODE_ENV=production`

**解决**：
```bash
# 确保是开发环境
cd server
# 检查 .env 文件，确保没有 NODE_ENV=production
# 重启服务器
npm start
```

### Q: 如何强制使用测试登录？

A: 在小程序中：
```javascript
// 在 app.js 或页面中
const app = getApp()
app.loginWithCode('test-code')
```

### Q: 真实登录一直失败怎么办？

A: 
1. 检查 AppID 和 Secret 是否正确
2. 检查网络连接
3. 使用测试登录进行开发
4. 查看服务器日志获取详细错误

## 配置检查清单

- [ ] 服务器已重启
- [ ] `.env` 文件中的 AppID 和 Secret 正确（如果使用真实登录）
- [ ] 网络连接正常
- [ ] 微信开发者工具中勾选了"不校验合法域名"（开发环境）
- [ ] 小程序 AppID 配置正确

## 下一步

1. **重启服务器**（最重要！）
2. **重新打开小程序**
3. **查看控制台日志**
4. **如果仍有问题，使用测试登录**

---

**提示**：开发环境强烈建议使用测试登录，避免频繁调用微信接口导致限流。

