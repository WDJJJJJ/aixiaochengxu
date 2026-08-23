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
    // 如果用户已主动退出，不再静默自动登录
    if (wx.getStorageSync('loggedOut')) {
      console.log('用户已退出登录，跳过静默登录')
      return
    }
    wx.cloud.callFunction({
      name: 'login',
      data: {},
      success: (res: any) => {
        const result = res.result || {}
        if (result.code === 'OK' && result.openid) {
          this.globalData.openid = result.openid
          console.log('云开发换取 openId 成功:', result.openid)
          // 仅缓存 openId，供业务使用
          wx.setStorageSync('openid', result.openid)
          // 注意：不在这里自动设 logged=true。
          // logged 只由用户主动点"微信一键登录"按钮后设置，
          // 这样退出登录后重启不会自动回到已登录态。
          // 如果云端已有用户资料，预存一份 userInfo 备用（但仍未登录）
          if (result.user && result.user.nickName !== '微信用户') {
            wx.setStorageSync('userInfo', result.user)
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
