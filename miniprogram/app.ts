// app.ts
App<IAppOption>({
  globalData: {
    justPublished: null as any,
  },
  onLaunch() {
    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

    // 登录
    wx.login({
      success: res => {
        console.log('wx.login code:', res.code)
        // 真实项目：发送 res.code 到后台换取 openId, sessionKey, unionId
      },
    })
  },
})
