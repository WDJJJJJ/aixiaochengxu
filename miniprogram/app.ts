// app.ts
App<IAppOption>({
  globalData: {
    justPublished: null as any,
    openid: '',
  },
  onLaunch() {
    // 初始化云开发环境
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'cloud1-d9gx5zmkfb9b0b160',
        traceUser: true,
      })
    }

    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 静默登录：换取 openId（不弹窗，不依赖用户授权）
    this.silentLogin()
  },

  silentLogin() {
    wx.cloud.callFunction({
      name: 'login',
      data: {},
      success: (res: any) => {
        const result = res.result || {}
        if (result.code === 'OK' && result.openid) {
          this.globalData.openid = result.openid
          console.log('云开发登录成功:', result.openid)
          // 把用户信息缓存到本地，方便页面读取
          wx.setStorageSync('openid', result.openid)
          if (result.user) {
            wx.setStorageSync('userInfo', result.user)
            wx.setStorageSync('logged', true)
          }
        } else {
          console.warn('云开发登录未成功:', result)
        }
      },
      fail: (err) => {
        console.error('调用 login 云函数失败:', err)
      },
    })
  },
})
