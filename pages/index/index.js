// pages/index/index.js
Page({
  data: {
  },
  onLoad() {
  },
  goToTank() {
    wx.switchTab({
      url: '/pages/tank/tank'
    })
  },
  goToDraw() {
    wx.switchTab({
      url: '/pages/draw/draw'
    })
  }
})

