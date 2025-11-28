# 图标生成说明

## 需要的图标文件

项目需要以下图标文件（放在 `images` 目录）：

### TabBar 图标（必需）
- `tank.png` / `tank-active.png` - 鱼缸图标
- `draw.png` / `draw-active.png` - 画鱼图标  
- `my.png` / `my-active.png` - 我的图标

### 其他图标（可选）
- `logo.png` - 应用 Logo（首页使用）
- `default-avatar.png` - 默认头像

## 图标规格要求

### TabBar 图标
- **尺寸**：81px × 81px（推荐）
- **格式**：PNG（支持透明背景）
- **颜色**：
  - 未选中：灰色 (#7A7E83)
  - 选中：绿色 (#3cc51f)

### Logo 和头像
- **尺寸**：建议 200px × 200px 或更大
- **格式**：PNG（支持透明背景）

## 生成方法

### 方法1：使用在线图标库

推荐使用以下免费图标库：
1. **IconFont**：https://www.iconfont.cn/
2. **Flaticon**：https://www.flaticon.com/
3. **Icons8**：https://icons8.com/

搜索关键词：
- 鱼缸：`fish tank`, `aquarium`
- 画鱼：`draw`, `paint`, `brush`
- 我的：`user`, `profile`, `account`

### 方法2：使用 AI 生成

可以使用 AI 工具生成图标：
- **Midjourney**
- **DALL-E**
- **Stable Diffusion**

提示词示例：
- "Simple icon of fish tank, minimal style, green color, 81x81px"
- "Simple icon of paint brush, minimal style, gray color, 81x81px"

### 方法3：使用设计工具

使用 Figma、Sketch 或 Photoshop 设计：
1. 创建 81×81px 的画布
2. 设计简单的图标
3. 导出为 PNG（支持透明背景）

### 方法4：使用 Python 脚本生成占位符

我已经创建了 `generate-icons.py` 脚本，可以生成简单的占位符图标。

## 快速生成占位符

### 方法1：使用 HTML 生成器（最简单）

1. 在浏览器中打开 `images/create-simple-icons.html`
2. 点击"下载"按钮保存每个图标
3. 将下载的图标文件放到 `images` 目录

### 方法2：使用在线工具

访问以下在线图标生成工具：
- https://www.favicon-generator.org/
- https://realfavicongenerator.net/
- https://www.canva.com/ （设计工具）

### 方法3：使用 Python 脚本（需要 Pillow）

```bash
pip install Pillow
python3 generate-icons.py
```

### 方法4：使用 Node.js 脚本（需要 canvas）

```bash
npm install canvas
node generate-icons.js
```

## 图标设计建议

1. **简洁明了**：TabBar 图标应该简单易识别
2. **一致性**：所有图标使用相同的设计风格
3. **对比度**：确保在白色背景上清晰可见
4. **尺寸**：严格按照 81×81px 设计

## 示例图标设计

### 鱼缸图标
- 简单的鱼缸轮廓
- 里面有几条小鱼
- 选中时填充绿色

### 画鱼图标
- 画笔或调色板
- 或者简单的画笔图标
- 选中时填充绿色

### 我的图标
- 用户头像轮廓
- 或者简单的用户图标
- 选中时填充绿色

