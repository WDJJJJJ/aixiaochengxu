Page({
  data: {
    tabValue: 'recommend',
    list: [],
    page: 1,
    loading: false,
    noMore: false,
  },

  onLoad() {
    this.loadList(true);
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ active: 'home' });
    }
    // 从发布页返回时，若标记了新发布，置顶显示
    const app = getApp();
    if (app.globalData && app.globalData.justPublished) {
      this.prependPublished();
      app.globalData.justPublished = null;
    }
  },

  // 生成模拟数据
  makeItem(i) {
    const seeds = ['ai-cat', 'ai-mountain', 'ai-flower', 'ai-portrait', 'ai-city', 'ai-forest'];
    const prompts = [
      '橘猫坐在窗台上晒太阳，电影感暖色调写实风格',
      '雪山下的湖泊倒影，梦幻极光风格',
      '一束牡丹花特写，水彩插画风格',
      '少女肖像，逆光写真，写实细腻',
      '赛博朋克城市夜景，霓虹雨后倒影',
      '森林精灵，奇幻插画风格',
    ];
    const authors = ['光与影的旅人', 'Aurora', '花间一壶酒', '人像社', '霓虹猫', '森之物语'];
    const idx = (i + seeds.length) % seeds.length;
    return {
      id: 1000 + i,
      image: `https://picsum.photos/seed/${seeds[idx]}/${i}/420`,
      prompt: prompts[idx],
      avatar: `https://picsum.photos/seed/u${i}/40/40`,
      author: authors[idx],
      likes: [128, 96, 43, 211, 57, 88][idx],
      liked: false,
    };
  },

  loadList(reset) {
    if (this.data.loading || this.data.noMore) return;
    this.setData({ loading: true });
    // 模拟网络请求
    setTimeout(() => {
      const start = reset ? 0 : this.data.list.length;
      const add = Array.from({ length: 6 }, (_, k) => this.makeItem(start + k));
      this.setData({
        list: reset ? add : this.data.list.concat(add),
        page: reset ? 1 : this.data.page + 1,
        loading: false,
        noMore: reset ? false : this.data.page >= 5,
      });
      if (reset) wx.stopPullDownRefresh();
    }, 600);
  },

  onPullDownRefresh() {
    this.loadList(true);
  },

  onReachBottom() {
    this.loadList(false);
  },

  onTabChange(e) {
    this.setData({ tabValue: e.detail.value, list: [], noMore: false, page: 1 }, () => {
      this.loadList(true);
    });
  },

  onCreate() {
    wx.navigateTo({ url: '/pages/create/index' });
  },

  onTapItem(e) {
    // 预留：进入图片详情
  },

  onToggleLike(e) {
    const id = e.currentTarget.dataset.id;
    const list = this.data.list.map((it) => {
      if (it.id === id) {
        return { ...it, liked: !it.liked, likes: it.likes + (it.liked ? -1 : 1) };
      }
      return it;
    });
    this.setData({ list });
  },

  // 发布后跳回首页，把新作品置顶
  prependPublished() {
    const info = getApp().globalData.justPublished;
    if (!info) return;
    const newItem = {
      id: Date.now(),
      image: info.image,
      prompt: info.prompt,
      avatar: info.avatar || 'https://picsum.photos/seed/me/40/40',
      author: info.author || '我',
      likes: 0,
      liked: false,
      justPublished: true,
    };
    wx.showToast({ title: '发布成功', icon: 'success', duration: 1500 });
    this.setData({ list: [newItem].concat(this.data.list) });
  },
});
