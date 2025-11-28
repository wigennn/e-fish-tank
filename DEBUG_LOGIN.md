# 开发环境登录调试指南

## 问题：微信开发者工具登录失败

在微信开发者工具中调试时，可能会遇到"微信登录失败"的问题。

## 常见原因和解决方法

### 1. AppID 和 Secret 未配置或配置错误

**检查方法：**
```bash
cd server
cat .env | grep WX
```

**解决方法：**
1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 进入"开发" -> "开发管理" -> "开发设置"
3. 获取 AppID 和 AppSecret
4. 在 `server/.env` 中配置：
   ```env
   WX_APPID=你的AppID
   WX_SECRET=你的AppSecret
   ```
5. 重启服务器

### 2. 使用测试号（AppID 无效）

**问题：** 在开发者工具中使用测试号时，code 可能无效

**解决方法：**
- 使用真实的 AppID（需要注册小程序）
- 或使用开发环境的测试登录功能（见下方）

### 3. Code 无效或已过期

**原因：**
- Code 只能使用一次
- Code 有效期 5 分钟

**解决方法：**
- 重新打开小程序，获取新的 code
- 确保 code 在 5 分钟内使用

### 4. 网络问题

**检查方法：**
```bash
# 测试是否能访问微信接口
curl "https://api.weixin.qq.com/sns/jscode2session?appid=test&secret=test&js_code=test&grant_type=authorization_code"
```

**解决方法：**
- 检查网络连接
- 检查防火墙设置
- 如果在国内，确保能访问微信服务器

## 开发环境测试登录

为了方便开发调试，已添加测试登录功能：

### 使用方法

在开发环境中，可以使用测试 code 进行登录：

```javascript
// 在小程序中
wx.login({
  success: (res) => {
    // 如果获取不到真实 code，可以使用测试 code
    const code = res.code || 'test-code'
    // 发送到服务器登录
  }
})
```

或者在服务器端，如果检测到 `code === 'test-code'`，会自动使用 mock 登录。

### 测试登录特点

- 不需要真实的 AppID 和 Secret
- 自动创建测试用户
- 可以正常使用所有功能
- 仅限开发环境使用

## 错误代码说明

### 40013 - AppID 无效
- **原因**：AppID 配置错误或不存在
- **解决**：检查 `server/.env` 中的 `WX_APPID`

### 40125 - AppSecret 无效
- **原因**：AppSecret 配置错误
- **解决**：检查 `server/.env` 中的 `WX_SECRET`，确保没有空格

### 40029 - Code 无效
- **原因**：Code 已使用过或已过期
- **解决**：重新获取 code（重新打开小程序）

### 45011 - API 调用太频繁
- **原因**：短时间内调用太多次
- **解决**：等待一段时间后重试

## 调试步骤

### 1. 检查服务器配置

```bash
cd server
# 检查 .env 文件
cat .env

# 检查服务器是否运行
curl http://localhost:3000/api/auth/login -X POST -H "Content-Type: application/json" -d '{"code":"test"}'
```

### 2. 检查小程序配置

在微信开发者工具中：
1. 点击右上角"详情"
2. 检查"本地设置"：
   - 勾选"不校验合法域名"
   - 检查 AppID 是否正确

### 3. 查看详细错误

在小程序控制台查看：
```javascript
// 查看登录请求的详细错误
wx.request({
  url: 'http://localhost:3000/api/auth/login',
  method: 'POST',
  data: { code: 'test-code' },
  success: (res) => {
    console.log('登录响应:', res.data)
  },
  fail: (err) => {
    console.error('请求失败:', err)
  }
})
```

### 4. 查看服务器日志

在服务器控制台查看详细错误信息：
```bash
cd server
npm start
# 查看控制台输出的错误信息
```

## 快速测试

### 方法1：使用测试登录

1. 在小程序中，如果获取不到 code，可以手动设置：
   ```javascript
   const code = 'test-code'
   ```

2. 发送到服务器，会自动使用测试登录

### 方法2：检查真实配置

1. 确保 `server/.env` 中有正确的配置
2. 重启服务器
3. 重新打开小程序
4. 查看控制台错误信息

## 生产环境注意事项

- 生产环境必须使用真实的 AppID 和 Secret
- 测试登录功能仅限开发环境
- 确保 AppSecret 的安全性，不要提交到代码仓库

## 常见问题

### Q: 为什么在开发者工具中登录失败？

A: 可能的原因：
1. 使用了测试号（AppID 无效）
2. AppID 和 Secret 未正确配置
3. Code 已过期或已使用

### Q: 可以使用测试登录吗？

A: 可以，在开发环境中使用 `test-code` 作为 code 即可。

### Q: 如何获取真实的 AppID？

A: 
1. 访问 https://mp.weixin.qq.com/
2. 注册小程序账号
3. 在"开发" -> "开发管理" -> "开发设置"中获取

---

**提示**：如果问题仍未解决，请查看服务器控制台的详细错误信息，或检查网络连接。

