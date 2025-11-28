// pages/fish-detail/fish-detail.js
const app = getApp()

Page({
  data: {
    fish: {},
    rechargePrice: 1.00
  },

  onLoad(options) {
    if (options.id) {
      this.loadFishDetail(options.id)
    }
  },

  loadFishDetail(fishId) {
    wx.showLoading({
      title: '加载中...'
    })

    const app = getApp()
    const token = wx.getStorageSync('token')

    wx.request({
      url: app.globalData.serverUrl + '/api/fish/detail',
      method: 'GET',
      data: {
        id: fishId
      },
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.data.success) {
          const fish = res.data.fish
          fish.energyPercent = (fish.energy / fish.maxEnergy) * 100
          fish.createTime = this.formatTime(fish.createdAt)
          this.setData({
            fish: fish
          })
        } else {
          wx.showToast({
            title: res.data.message || '加载失败',
            icon: 'none'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1500)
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

  formatTime(timestamp) {
    const date = new Date(timestamp)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hour = String(date.getHours()).padStart(2, '0')
    const minute = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  },

  rechargeEnergy() {
    const fish = this.data.fish
    wx.showModal({
      title: '充值体力',
      content: `确定要花费¥${this.data.rechargePrice}为这条小鱼充值体力吗？`,
      success: (res) => {
        if (res.confirm) {
          this.doRecharge()
        }
      }
    })
  },

  doRecharge() {
    wx.showLoading({
      title: '支付中...'
    })

    const app = getApp()
    const token = wx.getStorageSync('token')

    wx.request({
      url: app.globalData.serverUrl + '/api/fish/recharge',
      method: 'POST',
      data: {
        fishId: this.data.fish._id,
        amount: this.data.rechargePrice
      },
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.data.success) {
          // 调用微信支付
          const paymentParams = res.data.paymentParams
          wx.requestPayment({
            timeStamp: paymentParams.timeStamp,
            nonceStr: paymentParams.nonceStr,
            package: paymentParams.package,
            signType: paymentParams.signType,
            paySign: paymentParams.paySign,
            success: (payRes) => {
              wx.showToast({
                title: '充值成功！',
                icon: 'success'
              })
              // 重新加载鱼详情
              this.loadFishDetail(this.data.fish._id)
            },
            fail: (payErr) => {
              wx.showToast({
                title: '支付取消',
                icon: 'none'
              })
            }
          })
        } else {
          wx.showToast({
            title: res.data.message || '充值失败',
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

  renameFish() {
    wx.showModal({
      title: '重命名',
      editable: true,
      placeholderText: '请输入新名称',
      success: (res) => {
        if (res.confirm && res.content) {
          this.doRename(res.content)
        }
      }
    })
  },

  doRename(newName) {
    wx.showLoading({
      title: '保存中...'
    })

    const app = getApp()
    const token = wx.getStorageSync('token')

    wx.request({
      url: app.globalData.serverUrl + '/api/fish/rename',
      method: 'POST',
      data: {
        fishId: this.data.fish._id,
        name: newName
      },
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.data.success) {
          wx.showToast({
            title: '重命名成功',
            icon: 'success'
          })
          this.loadFishDetail(this.data.fish._id)
        } else {
          wx.showToast({
            title: res.data.message || '重命名失败',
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
  }
})

