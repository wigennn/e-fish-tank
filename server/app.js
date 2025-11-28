// server/app.js
const express = require('express')
const cors = require('cors')
const path = require('path')
const cron = require('node-cron')
require('dotenv').config()

// 初始化数据库（异步）
const { initDatabase, getDatabase } = require('./db/database')

const app = express()

// 等待数据库初始化
let dbReady = false

// 定义启动服务器函数（必须在 initDatabase 之前定义）
let serverStarted = false
const startServer = () => {
  if (serverStarted) return
  
  app.listen(PORT, () => {
    serverStarted = true
    console.log(`Server is running on port ${PORT}`)
    console.log(`测试登录: POST http://localhost:${PORT}/api/auth/login with {"code":"test-code"}`)
  })
}

const PORT = process.env.PORT || 3000

initDatabase().then(() => {
  dbReady = true
  console.log('Database ready')
  startServer()
}).catch(err => {
  console.error('Database initialization failed:', err)
  // 不退出进程，允许重试
  setTimeout(() => {
    console.log('Retrying database initialization...')
    initDatabase().then(() => {
      dbReady = true
      console.log('Database ready (retry)')
      startServer()
    }).catch(console.error)
  }, 5000)
  
  // 即使数据库初始化失败，也启动服务器（允许测试登录）
  setTimeout(() => {
    if (!serverStarted) {
      console.log('Warning: Starting server without database ready confirmation')
      startServer()
    }
  }, 2000)
})

// 数据库就绪检查中间件
const checkDbReady = (req, res, next) => {
  if (!dbReady) {
    // 尝试直接获取数据库，如果失败说明未初始化
    try {
      getDatabase()
      dbReady = true
      next()
    } catch (error) {
      return res.json({
        success: false,
        message: '数据库未初始化，请稍后重试',
        hint: '服务器正在初始化数据库，请等待几秒后重试'
      })
    }
  } else {
    next()
  }
}

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态文件服务（用于存储上传的图片）
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

console.log('SQLite database connected successfully')

// 路由（登录接口不需要数据库检查，因为测试登录可能先于数据库初始化）
app.use('/api/auth', require('./routes/auth'))
app.use('/api/fish', checkDbReady, require('./routes/fish'))
app.use('/api/user', checkDbReady, require('./routes/user'))

// 定时任务：每天执行大鱼吃小鱼逻辑
cron.schedule('0 0 * * *', async () => {
  console.log('执行每日大鱼吃小鱼任务...')
  const { performBigFishEatSmallFish } = require('./services/gameLogic')
  try {
    await performBigFishEatSmallFish()
    console.log('大鱼吃小鱼任务完成')
  } catch (error) {
    console.error('大鱼吃小鱼任务失败:', error)
  }
})

// 定时任务：每天更新鱼的体力
cron.schedule('0 0 * * *', async () => {
  console.log('执行每日体力更新任务...')
  const { updateFishEnergy } = require('./services/gameLogic')
  try {
    await updateFishEnergy()
    console.log('体力更新任务完成')
  } catch (error) {
    console.error('体力更新任务失败:', error)
  }
})

// 定时任务：检查并升级鱼
cron.schedule('0 */6 * * *', async () => {
  console.log('执行鱼升级检查任务...')
  const { checkAndUpgradeFish } = require('./services/gameLogic')
  try {
    await checkAndUpgradeFish()
    console.log('鱼升级检查任务完成')
  } catch (error) {
    console.error('鱼升级检查任务失败:', error)
  }
})

// 服务器启动逻辑已在上面定义

