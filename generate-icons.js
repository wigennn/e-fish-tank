#!/usr/bin/env node
/**
 * 生成微信小程序 TabBar 图标占位符
 * 使用 canvas (node-canvas) 生成简单的文字图标
 */

const fs = require('fs');
const path = require('path');

// 检查是否安装了 canvas
let canvas;
try {
  canvas = require('canvas');
} catch (e) {
  console.log('正在安装 canvas...');
  const { execSync } = require('child_process');
  try {
    execSync('npm install canvas --save-dev', { stdio: 'inherit' });
    canvas = require('canvas');
  } catch (err) {
    console.error('无法安装 canvas，使用简单的 SVG 方案...');
    generateSVGIcons();
    process.exit(0);
  }
}

// 图标配置
const ICONS = {
  'tank': { text: '鱼缸', color: '#7A7E83', activeColor: '#3cc51f' },
  'draw': { text: '画鱼', color: '#7A7E83', activeColor: '#3cc51f' },
  'my': { text: '我的', color: '#7A7E83', activeColor: '#3cc51f' },
};

const TABBAR_SIZE = 81;
const LOGO_SIZE = 200;

function createTabBarIcon(name, text, color) {
  const img = canvas.createCanvas(TABBAR_SIZE, TABBAR_SIZE);
  const ctx = img.getContext('2d');
  
  // 透明背景
  ctx.clearRect(0, 0, TABBAR_SIZE, TABBAR_SIZE);
  
  // 绘制圆形背景
  const margin = 8;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(TABBAR_SIZE / 2, TABBAR_SIZE / 2, (TABBAR_SIZE - margin * 2) / 2, 0, Math.PI * 2);
  ctx.fill();
  
  // 绘制文字
  ctx.fillStyle = 'white';
  ctx.font = 'bold 18px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, TABBAR_SIZE / 2, TABBAR_SIZE / 2);
  
  return img;
}

function createLogo() {
  const img = canvas.createCanvas(LOGO_SIZE, LOGO_SIZE);
  const ctx = img.getContext('2d');
  
  // 背景色
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0, 0, LOGO_SIZE, LOGO_SIZE);
  
  // 绘制圆形
  const margin = 20;
  ctx.fillStyle = 'white';
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(LOGO_SIZE / 2, LOGO_SIZE / 2, (LOGO_SIZE - margin * 2) / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  // 绘制文字
  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 36px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('电子鱼缸', LOGO_SIZE / 2, LOGO_SIZE / 2);
  
  return img;
}

function createDefaultAvatar() {
  const size = 120;
  const img = canvas.createCanvas(size, size);
  const ctx = img.getContext('2d');
  
  // 背景
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, size, size);
  
  // 绘制圆形头像
  const margin = 10;
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, (size - margin * 2) / 2, 0, Math.PI * 2);
  ctx.fill();
  
  // 绘制用户图标
  const centerX = size / 2;
  const centerY = size / 2;
  
  // 头部
  ctx.fillStyle = '#ccc';
  ctx.beginPath();
  ctx.arc(centerX, centerY - 10, 25, 0, Math.PI * 2);
  ctx.fill();
  
  // 身体
  ctx.beginPath();
  ctx.arc(centerX, centerY + 15, 30, 0, Math.PI, true);
  ctx.fill();
  
  return img;
}

function saveImage(img, filepath) {
  const buffer = img.toBuffer('image/png');
  fs.writeFileSync(filepath, buffer);
}

function generateSVGIcons() {
  console.log('使用 SVG 方案生成图标...');
  const imagesDir = path.join(__dirname, 'images');
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }
  
  // 生成简单的 SVG 图标（作为占位符）
  const svgTemplate = (text, color, size = 81) => `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 8}" fill="${color}"/>
  <text x="${size/2}" y="${size/2}" font-family="Arial" font-size="18" fill="white" text-anchor="middle" dominant-baseline="middle">${text}</text>
</svg>`;
  
  // 注意：小程序不支持 SVG，所以这只是说明
  console.log('注意：小程序不支持 SVG 格式，请使用 PNG 格式的图标。');
  console.log('建议使用在线工具或设计软件生成 PNG 图标。');
}

function main() {
  const imagesDir = path.join(__dirname, 'images');
  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }
  
  console.log('正在生成图标...');
  
  // 生成 TabBar 图标
  for (const [name, config] of Object.entries(ICONS)) {
    // 未选中状态
    const icon = createTabBarIcon(name, config.text, config.color);
    const iconPath = path.join(imagesDir, `${name}.png`);
    saveImage(icon, iconPath);
    console.log(`✓ 生成 ${iconPath}`);
    
    // 选中状态
    const iconActive = createTabBarIcon(name, config.text, config.activeColor);
    const iconActivePath = path.join(imagesDir, `${name}-active.png`);
    saveImage(iconActive, iconActivePath);
    console.log(`✓ 生成 ${iconActivePath}`);
  }
  
  // 生成 Logo
  const logo = createLogo();
  const logoPath = path.join(imagesDir, 'logo.png');
  saveImage(logo, logoPath);
  console.log(`✓ 生成 ${logoPath}`);
  
  // 生成默认头像
  const avatar = createDefaultAvatar();
  const avatarPath = path.join(imagesDir, 'default-avatar.png');
  saveImage(avatar, avatarPath);
  console.log(`✓ 生成 ${avatarPath}`);
  
  console.log('\n所有图标生成完成！');
  console.log('\n注意：这些是占位符图标，建议使用专业设计工具创建更美观的图标。');
}

if (require.main === module) {
  main();
}

module.exports = { main };

