// server/routes/user.js
const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const Fish = require('../models/Fish')
const Transaction = require('../models/Transaction')

// 获取用户统计信息
router.get('/stats', auth, (req, res) => {
  try {
    const fishList = Fish.find({ ownerId: req.user.id })
    const transactions = Transaction.find({ 
      userId: req.user.id, 
      status: 'completed' 
    })

    const totalFish = fishList.length
    const totalRecharge = transactions.reduce((sum, t) => sum + t.amount, 0)
    const highestLevel = fishList.length > 0 
      ? Math.max(...fishList.map(f => f.level)) 
      : 0

    res.json({
      success: true,
      stats: {
        totalFish,
        totalRecharge: totalRecharge.toFixed(2),
        highestLevel
      }
    })
  } catch (error) {
    console.error('User stats error:', error)
    res.json({
      success: false,
      message: '获取失败: ' + error.message
    })
  }
})

module.exports = router
