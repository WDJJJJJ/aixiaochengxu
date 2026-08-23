// pages/profile/index.ts
const app = getApp<IAppOption>()

Page({
  data: {
    logging: false,
    logged: false,
    userInfo: {
      avatarUrl: '',
      nickName: '微信用户',
      wxId: '',
    },
    following: 88,
    totalLikes: 0,
    works: [] as any[],
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ active: 'profile' })
    }
    this.refreshLoginState()
    this.refreshWorks()
  },

  // 从本地缓存读取登录态（app 启动时静默登录已写入）
  refreshLoginState() {
    const logged = wx.getStorageSync('logged')
    const userInfo = wx.getStorageSync('userInfo')
    if (logged && userInfo) {
      this.setData({
        logged: true,
        userInfo: {
          avatarUrl: userInfo.avatarUrl || '',
          nickName: userInfo.nickName || '微信用户',
          wxId: app.globalData.openid ? '已登录' : '',
        },
      })
    } else {
      this.setData({ logged: false })
    }
  },

  // 点击"微信一键登录"
  onLogin() {
    if (this.data.logging) return
    this.setData({ logging: true })
    // 重新登录，清掉"已退出"标记
    wx.removeStorageSync('loggedOut')

    // 1. 拿头像昵称（用 chooseAvatar + nickname 输入，兼容新版基础库）
    // 先静默调用云函数换 openId，再让用户填头像昵称
    this.doCloudLogin({}, () => {
      // 云端登录成功，再让用户选头像昵称
      this.chooseAvatarAndName()
    })
  },

  // 调云函数 login，把 userInfo 存/更新到云端
  doCloudLogin(userInfo: any, onSuccess: () => void) {
    wx.cloud.callFunction({
      name: 'login',
      data: { userInfo },
      success: (res: any) => {
        const result = res.result || {}
        if (result.code === 'OK') {
          app.globalData.openid = result.openid
          wx.setStorageSync('openid', result.openid)
          wx.setStorageSync('userInfo', result.user)
          wx.setStorageSync('logged', true)
          onSuccess()
        } else {
          this.setData({ logging: false })
          wx.showToast({ title: result.message || '登录失败', icon: 'none' })
        }
      },
      fail: (err) => {
        this.setData({ logging: false })
        console.error(err)
        wx.showToast({ title: '网络错误，登录失败', icon: 'none' })
      },
    })
  },

  // 选择头像 + 填昵称（新版基础库推荐方式）
  chooseAvatarAndName() {
    // 头像
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (mediaRes) => {
        const avatarPath = mediaRes.tempFiles[0].tempFilePath
        this.askNickName(avatarPath)
      },
      fail: () => {
        // 用户不选头像，用默认
        this.askNickName('')
      },
    })
  },

  askNickName(avatarPath: string) {
    wx.showModal({
      title: '设置昵称',
      editable: true,
      placeholderText: '请输入昵称',
      success: (modalRes) => {
        const nickName = (modalRes.content || '').trim() || '微信用户'
        const userInfo = {
          avatarUrl: avatarPath,
          nickName,
        }
        // 再调一次云函数，把头像昵称存进云端
        wx.cloud.callFunction({
          name: 'login',
          data: { userInfo },
          success: (res: any) => {
            const result = res.result || {}
            if (result.code === 'OK' && result.user) {
              wx.setStorageSync('userInfo', result.user)
              this.setData({
                logged: true,
                logging: false,
                userInfo: {
                  avatarUrl: result.user.avatarUrl || '',
                  nickName: result.user.nickName || '微信用户',
                  wxId: '已登录',
                },
              })
              wx.showToast({ title: '登录成功', icon: 'success' })
            } else {
              this.setData({ logging: false })
            }
          },
          fail: () => {
            this.setData({ logging: false })
            // 即便存云端失败，本地也认登录
            this.setData({
              logged: true,
              userInfo: { avatarUrl, nickName, wxId: '已登录' },
            })
            wx.showToast({ title: '已登录（云端同步失败）', icon: 'none' })
          },
        })
      },
      fail: () => {
        this.setData({ logging: false })
      },
    })
  },

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出当前账号吗？退出后可重新登录。',
      confirmText: '退出',
      confirmColor: '#0052D9',
      success: (res) => {
        if (!res.confirm) return
        // 清掉本地登录信息
        wx.removeStorageSync('logged')
        wx.removeStorageSync('userInfo')
        wx.removeStorageSync('openid')
        // 标记"已主动退出"，阻止 app 启动时的静默自动登录
        wx.setStorageSync('loggedOut', true)
        // 清掉全局登录态
        const app = getApp<IAppOption>()
        app.globalData.openid = ''
        this.setData({
          logged: false,
          userInfo: { avatarUrl: '', nickName: '微信用户', wxId: '' },
        })
        wx.showToast({ title: '已退出登录', icon: 'none' })
      },
    })
  },

  refreshWorks() {
    const works = wx.getStorageSync('myWorks') || []
    const mock = [
      { id: 1, image: 'https://picsum.photos/seed/me1/400/500', prompt: '赛博朋克城市夜景，霓虹雨后倒影', likes: 12, liked: true, time: '2天前' },
      { id: 2, image: 'https://picsum.photos/seed/me2/400/440', prompt: '水墨山水，留白意境', likes: 5, liked: false, time: '5天前' },
      { id: 3, image: 'https://picsum.photos/seed/me3/400/560', prompt: '森林精灵，奇幻插画', likes: 8, liked: false, time: '1周前' },
    ]
    const list = works.concat(mock)
    const totalLikes = list.reduce((s, w) => s + (w.likes || 0), 0)
    this.setData({ works: list, totalLikes })
  },

  onTapWork() {
    // 预留：进入作品详情
  },
})
