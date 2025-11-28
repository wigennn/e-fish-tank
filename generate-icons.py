#!/usr/bin/env python3
"""
生成微信小程序 TabBar 图标占位符
使用 PIL (Pillow) 库生成简单的文字图标
"""

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("请先安装 Pillow: pip install Pillow")
    exit(1)

import os

# 图标配置
ICONS = {
    'tank': {'text': '鱼缸', 'color': '#7A7E83', 'active_color': '#3cc51f'},
    'draw': {'text': '画鱼', 'color': '#7A7E83', 'active_color': '#3cc51f'},
    'my': {'text': '我的', 'color': '#7A7E83', 'active_color': '#3cc51f'},
}

# TabBar 图标尺寸
TABBAR_SIZE = (81, 81)

# Logo 尺寸
LOGO_SIZE = (200, 200)

def create_tabbar_icon(name, text, color, size=TABBAR_SIZE):
    """创建 TabBar 图标"""
    # 创建透明背景
    img = Image.new('RGBA', size, (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制圆形背景
    margin = 8
    circle_box = (margin, margin, size[0] - margin, size[1] - margin)
    draw.ellipse(circle_box, fill=color)
    
    # 尝试使用系统字体，如果失败则使用默认字体
    try:
        # macOS
        font_path = '/System/Library/Fonts/STHeiti Light.ttc'
        font = ImageFont.truetype(font_path, 20)
    except:
        try:
            # Windows
            font_path = 'C:/Windows/Fonts/msyh.ttc'
            font = ImageFont.truetype(font_path, 20)
        except:
            # Linux 或默认字体
            try:
                font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
            except:
                font = ImageFont.load_default()
    
    # 计算文字位置（居中）
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    text_x = (size[0] - text_width) // 2
    text_y = (size[1] - text_height) // 2 - 5
    
    # 绘制白色文字
    draw.text((text_x, text_y), text, fill='white', font=font)
    
    return img

def create_logo(size=LOGO_SIZE):
    """创建 Logo"""
    img = Image.new('RGBA', size, (14, 165, 233, 255))  # #0ea5e9
    draw = ImageDraw.Draw(img)
    
    # 绘制圆形
    margin = 20
    circle_box = (margin, margin, size[0] - margin, size[1] - margin)
    draw.ellipse(circle_box, fill='white', outline='#1e3a8a', width=5)
    
    # 绘制文字
    try:
        font = ImageFont.truetype('/System/Library/Fonts/STHeiti Light.ttc', 40)
    except:
        try:
            font = ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 40)
        except:
            try:
                font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
            except:
                font = ImageFont.load_default()
    
    text = '电子鱼缸'
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    text_x = (size[0] - text_width) // 2
    text_y = (size[1] - text_height) // 2
    
    draw.text((text_x, text_y), text, fill='#1e3a8a', font=font)
    
    return img

def create_default_avatar(size=(120, 120)):
    """创建默认头像"""
    img = Image.new('RGBA', size, (200, 200, 200, 255))
    draw = ImageDraw.Draw(img)
    
    # 绘制圆形头像
    margin = 10
    circle_box = (margin, margin, size[0] - margin, size[1] - margin)
    draw.ellipse(circle_box, fill='white')
    
    # 绘制用户图标（简单的圆形）
    center_x, center_y = size[0] // 2, size[1] // 2
    head_radius = 25
    body_y = center_y + 15
    
    # 头部
    draw.ellipse(
        (center_x - head_radius, center_y - head_radius - 10,
         center_x + head_radius, center_y + head_radius - 10),
        fill='#ccc'
    )
    
    # 身体（半圆）
    body_points = [
        (center_x - 30, body_y),
        (center_x + 30, body_y),
        (center_x + 30, body_y + 25),
        (center_x - 30, body_y + 25),
    ]
    draw.ellipse(
        (center_x - 30, body_y - 5,
         center_x + 30, body_y + 30),
        fill='#ccc'
    )
    
    return img

def main():
    """主函数"""
    # 确保 images 目录存在
    images_dir = 'images'
    if not os.path.exists(images_dir):
        os.makedirs(images_dir)
    
    print("正在生成图标...")
    
    # 生成 TabBar 图标
    for name, config in ICONS.items():
        # 未选中状态
        icon = create_tabbar_icon(name, config['text'], config['color'])
        icon_path = os.path.join(images_dir, f'{name}.png')
        icon.save(icon_path, 'PNG')
        print(f"✓ 生成 {icon_path}")
        
        # 选中状态
        icon_active = create_tabbar_icon(name, config['text'], config['active_color'])
        icon_active_path = os.path.join(images_dir, f'{name}-active.png')
        icon_active.save(icon_active_path, 'PNG')
        print(f"✓ 生成 {icon_active_path}")
    
    # 生成 Logo
    logo = create_logo()
    logo_path = os.path.join(images_dir, 'logo.png')
    logo.save(logo_path, 'PNG')
    print(f"✓ 生成 {logo_path}")
    
    # 生成默认头像
    avatar = create_default_avatar()
    avatar_path = os.path.join(images_dir, 'default-avatar.png')
    avatar.save(avatar_path, 'PNG')
    print(f"✓ 生成 {avatar_path}")
    
    print("\n所有图标生成完成！")
    print("\n注意：这些是占位符图标，建议使用专业设计工具创建更美观的图标。")

if __name__ == '__main__':
    main()

