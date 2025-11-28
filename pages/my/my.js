// pages/my/my.js
const app = getApp()

Page({
  data: {
    userInfo: {},
    myFishList: [],
    stats: {
      totalFish: 0,
      totalRecharge: 0,
      highestLevel: 0
    }
  },

  onLoad() {
    this.loadUserInfo()
    this.loadMyFish()
    this.loadStats()
  },

  onShow() {
    this.loadMyFish()
    this.loadStats()
  },

  loadUserInfo() {
    const app = getApp()
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo')
    
    if (userInfo) {
      this.setData({
        userInfo: userInfo
      })
    } else {
      // 从服务器获取用户信息
      const token = wx.getStorageSync('token')
      if (token) {
        wx.request({
          url: app.globalData.serverUrl + '/api/auth/userInfo',
          method: 'GET',
          header: {
            'Authorization': 'Bearer ' + token
          },
          success: (res) => {
            if (res.data.success) {
              this.setData({
                userInfo: res.data.userInfo
              })
              app.globalData.userInfo = res.data.userInfo
              wx.setStorageSync('userInfo', res.data.userInfo)
            }
          }
        })
      } else {
        // 如果没有token，尝试获取用户信息
        app.getUserProfile().then((userInfo) => {
          this.setData({
            userInfo: userInfo
          })
        }).catch(() => {
          // 用户拒绝授权
          this.setData({
            userInfo: {
              nickName: '未登录',
              avatarUrl: ''
            }
          })
        })
      }
    }
  },

  loadMyFish() {
    wx.showLoading({
      title: '加载中...'
    })

    const app = getApp()
    const token = wx.getStorageSync('token')

    wx.request({
      url: app.globalData.serverUrl + '/api/fish/my',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        wx.hideLoading()
        if (res.data.success) {
          this.setData({
            myFishList: res.data.fishList || []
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

  loadStats() {
    const app = getApp()
    const token = wx.getStorageSync('token')

    wx.request({
      url: app.globalData.serverUrl + '/api/user/stats',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        if (res.data.success) {
          this.setData({
            stats: res.data.stats || {
              totalFish: 0,
              totalRecharge: 0,
              highestLevel: 0
            }
          })
        }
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
  },

  // 处理登录
  handleLogin() {
    const app = getApp()
    const token = wx.getStorageSync('token')
    
    if (token) {
      // 已有token，尝试获取用户信息
      this.loadUserInfo()
      return
    }

    // 执行登录
    wx.showLoading({
      title: '登录中...'
    })

    // 先获取 code
    wx.login({
      success: (res) => {
        if (res.code) {
          // 尝试获取用户信息并登录
          app.getUserProfile().then((userInfo) => {
            // 使用用户信息登录
            app.loginWithCode(res.code, userInfo).then(() => {
              wx.hideLoading()
              this.loadUserInfo()
              this.loadMyFish()
              this.loadStats()
              wx.showToast({
                title: '登录成功',
                icon: 'success'
              })
            }).catch((err) => {
              wx.hideLoading()
              wx.showToast({
                title: err.message || '登录失败',
                icon: 'none'
              })
            })
          }).catch(() => {
            // 用户拒绝授权，使用静默登录
            app.loginWithCode(res.code).then(() => {
              wx.hideLoading()
              this.loadUserInfo()
              this.loadMyFish()
              this.loadStats()
              wx.showToast({
                title: '登录成功',
                icon: 'success'
              })
            }).catch((err) => {
              wx.hideLoading()
              wx.showToast({
                title: err.message || '登录失败',
                icon: 'none'
              })
            })
          })
        } else {
          wx.hideLoading()
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        })
      }
    })
  }
})

