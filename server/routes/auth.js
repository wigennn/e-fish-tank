// server/routes/auth.js
const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const axios = require('axios')
const auth = require('../middleware/auth')
const User = require('../models/User')

// 微信登录
router.post('/login', async (req, res) => {
  try {
    const { code, userInfo } = req.body

    if (!code) {
      return res.json({
        success: false,
        message: '缺少code参数'
      })
    }

    // 开发环境：如果 code 是测试 code，优先使用 mock 登录
    const isDev = process.env.NODE_ENV !== 'production' || !process.env.NODE_ENV
    if (code === 'test-code' || code.startsWith('test-')) {
      console.log('使用测试登录（开发模式）')
      try {
        // 确保数据库已初始化
        const { getDatabase } = require('../db/database')
        try {
          getDatabase()
        } catch (dbError) {
          // 数据库未初始化，等待一下
          await new Promise(resolve => setTimeout(resolve, 1000))
          try {
            getDatabase()
          } catch (e) {
            return res.json({
              success: false,
              message: '数据库未初始化，请稍后重试',
              hint: '服务器正在初始化数据库，请等待几秒后重试'
            })
          }
        }

        const mockOpenId = 'dev_openid_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
        let user = User.findOrCreate({ openId: mockOpenId }, { openId: mockOpenId })
        
        if (!user || !user.id) {
          throw new Error('创建测试用户失败')
        }
        
        if (userInfo && userInfo.nickName) {
          user = User.update(user.id, {
            nickName: userInfo.nickName,
            avatarUrl: userInfo.avatarUrl || user.avatarUrl
          })
        }

        const token = jwt.sign(
          { 
            userId: user.id,
            openId: user.openId
          },
          process.env.JWT_SECRET || 'your-secret-key',
          { expiresIn: '30d' }
        )

        return res.json({
          success: true,
          token,
          userInfo: {
            _id: user.id,
            openId: user.openId,
            nickName: user.nickName || '测试用户',
            avatarUrl: user.avatarUrl || ''
          },
          isDev: true
        })
      } catch (error) {
        console.error('测试登录失败:', error)
        return res.json({
          success: false,
          message: '测试登录失败: ' + error.message,
          hint: '请检查数据库是否正常初始化，或重启服务器'
        })
      }
    }

    // 获取微信配置
    const appid = process.env.WX_APPID
    const secret = process.env.WX_SECRET

    if (!appid || !secret || appid === 'your-appid' || secret === 'your-secret') {
      return res.json({
        success: false,
        message: '请配置微信小程序 AppID 和 Secret。开发环境可以使用测试登录（code: test-code）',
        hint: '在 server/.env 文件中配置 WX_APPID 和 WX_SECRET，或使用 test-code 进行测试登录'
      })
    }

    // 调用微信接口获取openId和session_key
    let response
    try {
      response = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
        params: {
          appid,
          secret,
          js_code: code,
          grant_type: 'authorization_code'
        },
        timeout: 10000
      })
    } catch (error) {
      console.error('请求微信接口失败:', error.message)
      return res.json({
        success: false,
        message: '网络错误: ' + error.message,
        hint: '请检查网络连接或微信接口是否可访问。开发环境可以使用 test-code 进行测试登录'
      })
    }

    if (response.data.errcode) {
      console.error('微信登录错误:', response.data)
      
      // 详细的错误提示
      let errorMsg = '微信登录失败: ' + (response.data.errmsg || '未知错误')
      let hint = ''
      
      switch (response.data.errcode) {
        case 40013:
          errorMsg = 'AppID 无效'
          hint = '请检查 server/.env 中的 WX_APPID 是否正确，或使用 test-code 进行测试登录'
          break
        case 40125:
          errorMsg = 'AppSecret 无效'
          hint = '请检查 server/.env 中的 WX_SECRET 是否正确，或使用 test-code 进行测试登录'
          break
        case 40029:
          errorMsg = 'code 无效或已过期'
          hint = 'code 只能使用一次，且有效期5分钟。开发环境可以使用 test-code 进行测试登录'
          break
        case 45011:
          errorMsg = 'API 调用太频繁'
          hint = '请稍后再试，或使用 test-code 进行测试登录'
          break
        default:
          hint = `错误代码: ${response.data.errcode}。开发环境可以使用 test-code 进行测试登录`
      }
      
      return res.json({
        success: false,
        message: errorMsg,
        errcode: response.data.errcode,
        hint: hint
      })
    }

    const { openid, session_key, unionid } = response.data

    if (!openid) {
      return res.json({
        success: false,
        message: '获取 openid 失败',
        hint: '微信接口返回数据异常。开发环境可以使用 test-code 进行测试登录'
      })
    }

    // 确保数据库已初始化
    try {
      const { getDatabase } = require('../db/database')
      getDatabase()
    } catch (dbError) {
      await new Promise(resolve => setTimeout(resolve, 1000))
      try {
        const { getDatabase } = require('../db/database')
        getDatabase()
      } catch (e) {
        return res.json({
          success: false,
          message: '数据库未初始化，请稍后重试',
          hint: '服务器正在初始化数据库，请等待几秒后重试'
        })
      }
    }

    // 查找或创建用户
    let user
    try {
      user = User.findOrCreate({ openId: openid }, { openId: openid })
      
      if (!user || !user.id) {
        throw new Error('创建或查找用户失败')
      }

      // 如果提供了用户信息，更新用户信息
      if (userInfo && userInfo.nickName) {
        user = User.update(user.id, {
          nickName: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl || user.avatarUrl
        })
      }

      // 生成JWT token
      const token = jwt.sign(
        { 
          userId: user.id,
          openId: user.openId
        },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '30d' }
      )

      res.json({
        success: true,
        token,
        userInfo: {
          _id: user.id,
          openId: user.openId,
          nickName: user.nickName || '未命名用户',
          avatarUrl: user.avatarUrl || ''
        }
      })
    } catch (error) {
      console.error('创建用户失败:', error)
      return res.json({
        success: false,
        message: '创建用户失败: ' + error.message,
        hint: '请检查数据库是否正常，或重启服务器'
      })
    }
  } catch (error) {
    console.error('Login error:', error)
    res.json({
      success: false,
      message: '登录失败: ' + (error.message || '网络错误'),
      hint: '开发环境可以使用 test-code 进行测试登录'
    })
  }
})

// 更新用户信息
router.post('/updateUserInfo', auth, (req, res) => {
  try {
    const { nickName, avatarUrl } = req.body

    if (!nickName && !avatarUrl) {
      return res.json({
        success: false,
        message: '请提供要更新的信息'
      })
    }

    const updateData = {}
    if (nickName) updateData.nickName = nickName
    if (avatarUrl) updateData.avatarUrl = avatarUrl

    const user = User.update(req.user.id, updateData)

    if (!user) {
      return res.json({
        success: false,
        message: '用户不存在'
      })
    }

    res.json({
      success: true,
      userInfo: {
        _id: user.id,
        nickName: user.nickName,
        avatarUrl: user.avatarUrl
      },
      message: '更新成功'
    })
  } catch (error) {
    console.error('Update user info error:', error)
    res.json({
      success: false,
      message: '更新失败: ' + error.message
    })
  }
})

// 获取当前用户信息
router.get('/userInfo', auth, (req, res) => {
  try {
    const user = User.findById(req.user.id)
    
    if (!user) {
      return res.json({
        success: false,
        message: '用户不存在'
      })
    }

    res.json({
      success: true,
      userInfo: {
        _id: user.id,
        openId: user.openId,
        nickName: user.nickName,
        avatarUrl: user.avatarUrl,
        totalRecharge: user.totalRecharge
      }
    })
  } catch (error) {
    console.error('Get user info error:', error)
    res.json({
      success: false,
      message: '获取失败: ' + error.message
    })
  }
})

module.exports = router
