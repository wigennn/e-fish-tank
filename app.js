// app.js
App({
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 检查是否有已保存的token
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    
    if (token && userInfo) {
      this.globalData.token = token
      this.globalData.userInfo = userInfo
      // 验证token是否有效
      this.checkToken()
    } else {
      // 执行登录
      this.doLogin()
    }
  },

  // 执行登录
  doLogin() {
    wx.login({
      success: res => {
        if (res.code) {
          // 尝试获取用户信息（如果用户已授权）
          this.getUserProfileAndLogin(res.code)
        } else {
          // 开发环境：如果获取不到 code，尝试使用测试登录
          console.log('未获取到 code，尝试测试登录')
          this.loginWithCode('test-code').catch(() => {
            wx.showToast({
              title: '登录失败',
              icon: 'none'
            })
          })
        }
      },
      fail: err => {
        console.error('wx.login failed:', err)
        // 开发环境：如果 wx.login 失败，尝试测试登录
        console.log('wx.login 失败，尝试测试登录')
        this.loginWithCode('test-code').catch(() => {
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          })
        })
      }
    })
  },

  // 获取用户信息并登录
  getUserProfileAndLogin(code) {
    // 先尝试静默登录（不获取用户信息）
    this.loginWithCode(code).catch((err) => {
      console.error('登录失败，尝试测试登录:', err)
      // 如果真实登录失败，尝试测试登录（开发环境）
      if (code && code !== 'test-code') {
        console.log('尝试使用测试登录')
        this.loginWithCode('test-code').catch(() => {
          wx.showToast({
            title: '登录失败',
            icon: 'none',
            duration: 2000
          })
        })
      }
    })
    
    // 尝试获取用户信息（如果用户已授权过）
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userInfo']) {
          // 用户已授权，获取用户信息
          wx.getUserInfo({
            success: (userRes) => {
              // 更新用户信息
              this.updateUserInfo(userRes.userInfo)
            },
            fail: () => {
              // 获取失败，使用静默登录
              console.log('获取用户信息失败，使用静默登录')
            }
          })
        }
      }
    })
  },

  // 使用code登录
  loginWithCode(code, userInfo = null) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: this.globalData.serverUrl + '/api/auth/login',
        method: 'POST',
        data: {
          code: code,
          userInfo: userInfo
        },
        success: (res) => {
          if (res.data.success) {
            this.globalData.userInfo = res.data.userInfo
            this.globalData.token = res.data.token
            wx.setStorageSync('token', res.data.token)
            wx.setStorageSync('userInfo', res.data.userInfo)
            console.log('登录成功')
            resolve(res.data)
          } else {
            console.error('登录失败:', res.data)
            let content = res.data.message || '登录失败'
            if (res.data.hint) {
              content += '\n\n' + res.data.hint
            }
            
            if (res.data.message && res.data.message.includes('请配置')) {
              wx.showModal({
                title: '配置提示',
                content: content,
                showCancel: false
              })
            } else {
              wx.showModal({
                title: '登录失败',
                content: content,
                showCancel: false
              })
            }
            reject(new Error(res.data.message || '登录失败'))
          }
        },
        fail: (err) => {
          console.error('登录请求失败:', err)
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  },

  // 更新用户信息
  updateUserInfo(userInfo) {
    const token = this.globalData.token
    if (!token) return

    wx.request({
      url: this.globalData.serverUrl + '/api/auth/updateUserInfo',
      method: 'POST',
      header: {
        'Authorization': 'Bearer ' + token
      },
      data: {
        nickName: userInfo.nickName,
        avatarUrl: userInfo.avatarUrl
      },
      success: (res) => {
        if (res.data.success) {
          this.globalData.userInfo = res.data.userInfo
          wx.setStorageSync('userInfo', res.data.userInfo)
        }
      }
    })
  },

  // 验证token
  checkToken() {
    const token = this.globalData.token
    if (!token) {
      this.doLogin()
      return
    }

    wx.request({
      url: this.globalData.serverUrl + '/api/auth/userInfo',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + token
      },
      success: (res) => {
        if (res.data.success) {
          this.globalData.userInfo = res.data.userInfo
          wx.setStorageSync('userInfo', res.data.userInfo)
        } else {
          // token失效，重新登录
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          this.doLogin()
        }
      },
      fail: () => {
        // 网络错误，保留本地token
        console.log('验证token失败，保留本地token')
      }
    })
  },

  // 获取用户信息（需要用户授权）
  getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          const userInfo = res.userInfo
          // 更新服务器上的用户信息
          this.updateUserInfo(userInfo)
          resolve(userInfo)
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  },

  globalData: {
    userInfo: null,
    token: null,
    serverUrl: 'http://localhost:3000' // 本地开发服务器地址
  }
})

