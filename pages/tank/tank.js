// pages/tank/tank.js
const app = getApp()

Page({
  data: {
    fishList: [],
    ctx: null
  },

  onLoad() {
    this.loadFishList()
    this.initCanvas()
  },

  onShow() {
    this.loadFishList()
  },

  initCanvas() {
    const ctx = wx.createCanvasContext('tankCanvas')
    this.setData({ ctx })
    this.drawTank()
  },

  drawTank() {
    const ctx = this.data.ctx
    if (!ctx) return
    
    // 绘制鱼缸背景
    const gradient = ctx.createLinearGradient(0, 0, 0, 600)
    gradient.addColorStop(0, '#87CEEB')
    gradient.addColorStop(1, '#4682B4')
    ctx.setFillStyle(gradient)
    ctx.fillRect(0, 0, 375, 600)
    
    // 绘制水草等装饰
    ctx.setFillStyle('#228B22')
    ctx.beginPath()
    ctx.arc(50, 550, 30, 0, 2 * Math.PI)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(150, 580, 25, 0, 2 * Math.PI)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(300, 560, 35, 0, 2 * Math.PI)
    ctx.fill()
    
    ctx.draw()
  },

  loadFishList() {
    wx.showLoading({
      title: '加载中...'
    })

    const app = getApp()
    const token = wx.getStorageSync('token')

    wx.request({
      url: app.globalData.serverUrl + '/api/fish/list',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.data.success) {
          this.setData({
            fishList: res.data.fishList || []
          })
        } else {
          wx.showToast({
            title: res.data.message || '加载失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        })
      }
    })
  },

  viewFishDetail(e) {
    const fish = e.currentTarget.dataset.fish
    wx.navigateTo({
      url: '/pages/fish-detail/fish-detail?id=' + fish._id
    })
  },

  goToDraw() {
    wx.switchTab({
      url: '/pages/draw/draw'
    })
  }
})

