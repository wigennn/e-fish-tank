#!/bin/bash
# 测试登录功能

echo "=== 测试登录接口 ==="
echo ""

# 测试1: 测试登录
echo "1. 测试登录 (test-code):"
curl -s http://localhost:3000/api/auth/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"code":"test-code"}' | python3 -m json.tool 2>/dev/null || echo "请求失败"
echo ""
echo ""

# 测试2: 缺少code
echo "2. 测试缺少code:"
curl -s http://localhost:3000/api/auth/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{}' | python3 -m json.tool 2>/dev/null || echo "请求失败"
echo ""

