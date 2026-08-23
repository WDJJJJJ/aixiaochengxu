Page({
  data: {
    logged: false,
    userInfo: {
      avatarUrl: 'https://picsum.photos/seed/me-avatar/120/120',
      nickName: 'Jiepei',
      wxId: 'jiepei_wx',
    },
    following: 88,
    totalLikes: 0,
    works: [],
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ active: 'profile' });
    }
    // 读取本地保存的登录态与作品
    const logged = wx.getStorageSync('logged');
    const userInfo = wx.getStorageSync('userInfo');
    if (logged && userInfo) {
      this.setData({ logged: true, userInfo });
    }
    this.refreshWorks();
  },

  refreshWorks() {
    const works = wx.getStorageSync('myWorks') || [];
    const mock = [
      { id: 1, image: 'https://picsum.photos/seed/me1/400/500', prompt: '赛博朋克城市夜景，霓虹雨后倒影', likes: 12, liked: true, time: '2天前' },
      { id: 2, image: 'https://picsum.photos/seed/me2/400/440', prompt: '水墨山水，留白意境', likes: 5, liked: false, time: '5天前' },
      { id: 3, image: 'https://picsum.photos/seed/me3/400/560', prompt: '森林精灵，奇幻插画', likes: 8, liked: false, time: '1周前' },
    ];
    const list = works.concat(mock);
    const totalLikes = list.reduce((s, w) => s + (w.likes || 0), 0);
    this.setData({ works: list, totalLikes });
  },

  onLogin() {
    // 真实项目用 wx.login + 后端换取 openId，此处模拟微信登录
    wx.getUserProfile({
      desc: '用于展示头像和昵称',
      success: (res) => {
        const userInfo = {
          avatarUrl: res.userInfo.avatarUrl,
          nickName: res.userInfo.nickName || '微信用户',
          wxId: res.userInfo.nickName ? res.userInfo.nickName + '_wx' : '已登录',
        };
        wx.setStorageSync('logged', true);
        wx.setStorageSync('userInfo', userInfo);
        this.setData({ logged: true, userInfo });
        wx.showToast({ title: '登录成功', icon: 'success' });
      },
      fail: () => {
        // 用户拒绝授权时，仍用默认信息进入（演示用）
        wx.setStorageSync('logged', true);
        wx.setStorageSync('userInfo', this.data.userInfo);
        this.setData({ logged: true });
        wx.showToast({ title: '登录成功', icon: 'success' });
      },
    });
  },

  onLogout() {
    wx.removeStorageSync('logged');
    wx.removeStorageSync('userInfo');
    this.setData({ logged: false });
  },

  onTapWork() {
    // 预留：进入作品详情
  },
});
