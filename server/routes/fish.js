// server/routes/fish.js
const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const auth = require('../middleware/auth')
const Fish = require('../models/Fish')
const Transaction = require('../models/Transaction')
const User = require('../models/User')

// 配置multer用于文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads')
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true })
    }
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, 'fish-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('只支持图片格式: jpeg, jpg, png, gif'))
    }
  }
})

// 创建鱼
router.post('/create', auth, upload.single('fishImage'), (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        success: false,
        message: '请上传图片'
      })
    }

    const imageUrl = `/uploads/${req.file.filename}`
    
    const fish = Fish.create({
      ownerId: req.user.id,
      imageUrl: imageUrl,
      name: req.body.name || '未命名小鱼'
    })

    res.json({
      success: true,
      fish: {
        _id: fish.id,
        ...fish
      },
      message: '小鱼创建成功！'
    })
  } catch (error) {
    console.error('Create fish error:', error)
    res.json({
      success: false,
      message: '创建失败: ' + error.message
    })
  }
})

// 获取所有鱼（鱼缸）
router.get('/list', auth, (req, res) => {
  try {
    let fishList = Fish.findWithOwner({ 
      isAlive: true,
      limit: 100
    })

    // 更新每条鱼的剩余天数
    fishList.forEach(fish => {
      Fish.calculateDaysLeft(fish)
    })
    
    // 重新获取更新后的数据
    fishList = Fish.findWithOwner({ 
      isAlive: true,
      limit: 100
    })

    res.json({
      success: true,
      fishList: fishList.map(fish => ({
        _id: fish.id,
        name: fish.name,
        imageUrl: fish.imageUrl,
        level: fish.level,
        energy: Math.floor(fish.energy),
        maxEnergy: fish.maxEnergy,
        daysLeft: fish.daysLeft,
        ownerName: fish.ownerName || '未知用户',
        createdAt: fish.createdAt
      }))
    })
  } catch (error) {
    console.error('List fish error:', error)
    res.json({
      success: false,
      message: '获取失败: ' + error.message
    })
  }
})

// 获取我的鱼
router.get('/my', auth, (req, res) => {
  try {
    let fishList = Fish.find({ 
      ownerId: req.user.id, 
      isAlive: true,
      sort: 'createdAt DESC'
    })

    fishList.forEach(fish => {
      Fish.calculateDaysLeft(fish)
    })
    
    // 重新获取更新后的数据
    fishList = Fish.find({ 
      ownerId: req.user.id, 
      isAlive: true,
      sort: 'createdAt DESC'
    })

    res.json({
      success: true,
      fishList: fishList.map(fish => ({
        _id: fish.id,
        name: fish.name,
        imageUrl: fish.imageUrl,
        level: fish.level,
        energy: Math.floor(fish.energy),
        maxEnergy: fish.maxEnergy,
        daysLeft: fish.daysLeft,
        createdAt: fish.createdAt
      }))
    })
  } catch (error) {
    console.error('My fish error:', error)
    res.json({
      success: false,
      message: '获取失败: ' + error.message
    })
  }
})

// 获取鱼详情
router.get('/detail', auth, (req, res) => {
  try {
    const { id } = req.query
    const fish = Fish.findById(parseInt(id))
    if (!fish) {
      return res.json({
        success: false,
        message: '小鱼不存在'
      })
    }
    
    // 获取主人信息
    const User = require('../models/User')
    const owner = User.findById(fish.ownerId)

    Fish.calculateDaysLeft(fish)
    
    // 重新获取更新后的数据
    const updatedFish = Fish.findById(parseInt(id))

    res.json({
      success: true,
      fish: {
        _id: updatedFish.id,
        name: updatedFish.name,
        imageUrl: updatedFish.imageUrl,
        level: updatedFish.level,
        energy: Math.floor(updatedFish.energy),
        maxEnergy: updatedFish.maxEnergy,
        daysLeft: updatedFish.daysLeft,
        ownerName: owner ? owner.nickName : '未知用户',
        createdAt: updatedFish.createdAt
      }
    })
  } catch (error) {
    console.error('Fish detail error:', error)
    res.json({
      success: false,
      message: '获取失败: ' + error.message
    })
  }
})

// 重命名鱼
router.post('/rename', auth, (req, res) => {
  try {
    const { fishId, name } = req.body

    if (!name || name.trim().length === 0) {
      return res.json({
        success: false,
        message: '名称不能为空'
      })
    }

    const fish = Fish.findOne({ id: parseInt(fishId), ownerId: req.user.id })

    if (!fish) {
      return res.json({
        success: false,
        message: '小鱼不存在或无权操作'
      })
    }

    Fish.update(fish.id, { name: name.trim() })

    res.json({
      success: true,
      message: '重命名成功'
    })
  } catch (error) {
    console.error('Rename fish error:', error)
    res.json({
      success: false,
      message: '重命名失败: ' + error.message
    })
  }
})

// 充值体力
router.post('/recharge', auth, (req, res) => {
  try {
    const { fishId, amount } = req.body

    const fish = Fish.findOne({ id: parseInt(fishId), ownerId: req.user.id })

    if (!fish) {
      return res.json({
        success: false,
        message: '小鱼不存在或无权操作'
      })
    }

    if (!fish.isAlive) {
      return res.json({
        success: false,
        message: '小鱼已经死亡'
      })
    }

    // 计算增加的体力：1元 = 24小时 = 24点体力
    const energyAdded = amount * 24

    // 创建交易记录
    const transaction = Transaction.create({
      userId: req.user.id,
      fishId: fish.id,
      amount: amount,
      energyAdded: energyAdded,
      status: 'pending',
      transactionId: 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9)
    })

    // 这里应该调用微信支付接口
    // 为了演示，我们直接返回支付参数（实际需要调用微信支付统一下单接口）
    const paymentParams = {
      timeStamp: String(Math.floor(Date.now() / 1000)),
      nonceStr: Math.random().toString(36).substr(2, 15),
      package: 'prepay_id=wx' + Date.now(),
      signType: 'RSA',
      paySign: 'mock_sign_' + Date.now()
    }

    res.json({
      success: true,
      paymentParams: paymentParams,
      transactionId: transaction.id,
      message: '请完成支付'
    })
  } catch (error) {
    console.error('Recharge error:', error)
    res.json({
      success: false,
      message: '充值失败: ' + error.message
    })
  }
})

// 支付回调（微信支付成功后调用）
router.post('/recharge/callback', (req, res) => {
  try {
    const { transactionId, status } = req.body

    const transaction = Transaction.findById(parseInt(transactionId))
    if (!transaction) {
      return res.json({
        success: false,
        message: '交易记录不存在'
      })
    }

    if (status === 'success') {
      Transaction.update(transaction.id, { status: 'completed' })

      const fish = Fish.findById(transaction.fishId)
      if (fish && fish.isAlive) {
        Fish.addEnergy(fish, transaction.energyAdded)

        // 更新用户总充值
        User.findOneAndUpdate({ id: transaction.userId }, {
          $inc: { totalRecharge: transaction.amount }
        })
      }
    } else {
      Transaction.update(transaction.id, { status: 'failed' })
    }

    res.json({
      success: true,
      message: '处理完成'
    })
  } catch (error) {
    console.error('Recharge callback error:', error)
    res.json({
      success: false,
      message: '处理失败: ' + error.message
    })
  }
})

module.exports = router
