// pages/draw/draw.js
const app = getApp()

Page({
  data: {
    colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8C471', '#82E0AA'],
    currentColor: '#FF6B6B',
    brushSize: 5,
    ctx: null,
    isDrawing: false,
    lastX: 0,
    lastY: 0
  },

  onLoad() {
    this.initCanvas()
  },

  initCanvas() {
    const ctx = wx.createCanvasContext('drawCanvas')
    const systemInfo = wx.getSystemInfoSync()
    const canvasWidth = systemInfo.windowWidth - 40
    const canvasHeight = systemInfo.windowHeight - 400
    
    // 设置默认背景
    ctx.setFillStyle('#E8F4F8')
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)
    ctx.draw()
    
    this.setData({
      ctx: ctx,
      canvasWidth: canvasWidth,
      canvasHeight: canvasHeight
    })
  },

  selectColor(e) {
    const color = e.currentTarget.dataset.color
    this.setData({
      currentColor: color
    })
  },

  onBrushSizeChange(e) {
    this.setData({
      brushSize: e.detail.value
    })
  },

  onTouchStart(e) {
    const touch = e.touches[0]
    this.setData({
      isDrawing: true,
      lastX: touch.x,
      lastY: touch.y
    })
  },

  onTouchMove(e) {
    if (!this.data.isDrawing) return
    
    const touch = e.touches[0]
    const ctx = this.data.ctx
    const { currentColor, brushSize, lastX, lastY } = this.data
    
    ctx.setStrokeStyle(currentColor)
    ctx.setLineWidth(brushSize)
    ctx.setLineCap('round')
    ctx.setLineJoin('round')
    ctx.beginPath()
    ctx.moveTo(lastX, lastY)
    ctx.lineTo(touch.x, touch.y)
    ctx.stroke()
    ctx.draw(true)
    
    this.setData({
      lastX: touch.x,
      lastY: touch.y
    })
  },

  onTouchEnd() {
    this.setData({
      isDrawing: false
    })
  },

  clearCanvas() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空画布吗？',
      success: (res) => {
        if (res.confirm) {
          const ctx = this.data.ctx
          const { canvasWidth, canvasHeight } = this.data
          ctx.setFillStyle('#E8F4F8')
          ctx.fillRect(0, 0, canvasWidth, canvasHeight)
          ctx.draw()
        }
      }
    })
  },

  saveFish() {
    // 检查是否登录
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showModal({
        title: '需要登录',
        content: '保存小鱼需要先登录，是否前往登录？',
        success: (res) => {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/my/my'
            })
          }
        }
      })
      return
    }

    const ctx = this.data.ctx
    if (!ctx) {
      wx.showToast({
        title: '画布未初始化',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '保存中...'
    })

    // 将canvas转换为图片
    wx.canvasToTempFilePath({
      canvasId: 'drawCanvas',
      success: (res) => {
        // 上传图片到服务器
        const app = getApp()
        const token = wx.getStorageSync('token')
        
        wx.uploadFile({
          url: app.globalData.serverUrl + '/api/fish/create',
          filePath: res.tempFilePath,
          name: 'fishImage',
          header: {
            'Authorization': 'Bearer ' + token
          },
          formData: {
            color: this.data.currentColor,
            brushSize: this.data.brushSize
          },
          success: (uploadRes) => {
            wx.hideLoading()
            const result = JSON.parse(uploadRes.data)
            if (result.success) {
              wx.showToast({
                title: '保存成功！',
                icon: 'success'
              })
              // 清空画布
              this.clearCanvas()
              // 跳转到鱼缸查看
              setTimeout(() => {
                wx.switchTab({
                  url: '/pages/tank/tank'
                })
              }, 1500)
            } else {
              wx.showToast({
                title: result.message || '保存失败',
                icon: 'none'
              })
            }
          },
          fail: (err) => {
            wx.hideLoading()
            wx.showToast({
              title: '上传失败',
              icon: 'none'
            })
          }
        })
      },
      fail: (err) => {
        wx.hideLoading()
        wx.showToast({
          title: '生成图片失败',
          icon: 'none'
        })
      }
    })
  }
})

