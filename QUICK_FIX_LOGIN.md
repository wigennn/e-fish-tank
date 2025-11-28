# 快速修复登录问题

## 问题：微信开发者工具登录失败

## 快速解决方案

### 方案1：使用测试登录（推荐，开发环境）

已添加开发环境测试登录功能，无需配置 AppID 和 Secret：

1. **确保服务器运行在开发模式**
   ```bash
   cd server
   # 确保 NODE_ENV 不是 production
   npm start
   ```

2. **在小程序中测试**
   - 打开小程序
   - 如果登录失败，会自动尝试测试登录
   - 或手动使用 `test-code` 作为 code

### 方案2：配置真实的 AppID 和 Secret

1. **获取 AppID 和 Secret**
   - 访问 https://mp.weixin.qq.com/
   - 登录后进入"开发" -> "开发管理" -> "开发设置"
   - 复制 AppID 和 AppSecret

2. **配置到服务器**
   ```bash
   cd server
   # 编辑 .env 文件
   WX_APPID=你的AppID
   WX_SECRET=你的AppSecret
   ```

3. **重启服务器**
   ```bash
   npm start
   ```

### 方案3：检查常见问题

1. **Code 无效**
   - Code 只能使用一次
   - Code 有效期 5 分钟
   - 解决：重新打开小程序获取新 code

2. **网络问题**
   - 检查服务器是否能访问微信接口
   - 检查防火墙设置

3. **配置错误**
   - 检查 AppID 和 Secret 是否正确
   - 检查是否有空格或特殊字符

## 测试登录功能

开发环境已支持测试登录，使用 `test-code` 作为 code 即可：

```javascript
// 在小程序中
app.loginWithCode('test-code')
```

或让系统自动处理：如果真实登录失败，会自动尝试测试登录。

## 查看详细错误

1. **小程序控制台**
   - 打开微信开发者工具
   - 查看 Console 面板
   - 查看 Network 面板中的请求详情

2. **服务器日志**
   ```bash
   cd server
   npm start
   # 查看控制台输出的错误信息
   ```

## 错误代码对照

- **40013**: AppID 无效 → 检查 WX_APPID
- **40125**: AppSecret 无效 → 检查 WX_SECRET  
- **40029**: Code 无效 → 重新获取 code
- **45011**: 调用太频繁 → 等待后重试

## 立即测试

1. 重启服务器（确保是开发模式）
2. 重新打开小程序
3. 查看是否自动使用测试登录
4. 如果仍有问题，查看控制台错误信息

---

**提示**：开发环境建议使用测试登录，生产环境必须配置真实的 AppID 和 Secret。

