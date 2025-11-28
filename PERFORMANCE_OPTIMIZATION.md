# 性能优化配置说明

## 组件按需注入

### 配置说明

已在 `app.json` 中启用组件按需注入：

```json
{
  "lazyCodeLoading": "requiredComponents"
}
```

### 作用

1. **减少主包体积**：只加载当前页面需要的组件
2. **提升启动速度**：减少首屏加载时间
3. **优化性能**：按需加载，降低内存占用

### 工作原理

- `requiredComponents`：只加载页面中实际使用的组件
- 组件在首次使用时才会被加载和初始化
- 未使用的组件不会被打包到主包中

### 注意事项

1. **基础库要求**：需要基础库 2.11.1 及以上版本
2. **兼容性**：确保代码逻辑与组件加载方式兼容
3. **测试**：启用后需要充分测试各页面功能

## 其他性能优化建议

### 1. 代码分包

如果小程序体积较大，建议使用分包加载：

```json
{
  "subPackages": [
    {
      "root": "pages/subpackage1",
      "pages": [
        "page1/page1",
        "page2/page2"
      ]
    }
  ]
}
```

### 2. 图片优化

- 使用 WebP 格式（基础库 2.9.0+）
- 压缩图片大小
- 使用 CDN 加载图片

### 3. 网络请求优化

- 合并请求
- 使用缓存
- 设置合理的超时时间

### 4. 渲染优化

- 使用 `wx:if` 而不是 `hidden`（需要时才渲染）
- 避免在 `scroll-view` 中渲染大量数据
- 使用虚拟列表（长列表优化）

## 验证配置

在微信开发者工具中：
1. 编译项目
2. 查看控制台，应该不再有"启用组件按需注入"的提示
3. 检查性能面板，查看首包体积是否减小

## 相关文档

- [微信小程序组件按需注入](https://developers.weixin.qq.com/miniprogram/dev/framework/runtime/lazy-load.html)
- [小程序性能优化指南](https://developers.weixin.qq.com/miniprogram/dev/framework/performance/)

