Page({
  data: {
    prompt: '一只橘猫坐在窗台上晒太阳，电影感暖色调写实风格',
    promptEmpty: false,
    styleTags: [
      { name: '写实', active: true },
      { name: '动漫', active: false },
      { name: '电影感', active: false },
      { name: '梦幻', active: false },
      { name: '水彩', active: false },
      { name: '赛博朋克', active: false },
    ],
    negWords: ['文字', '模糊'],
    negInput: '',
    generating: false,
    publishing: false,
    resultImage: '',
  },

  onLoad() {
    this.setData({ promptEmpty: !this.data.prompt });
  },

  onPromptChange(e) {
    const v = e.detail.value;
    this.setData({ prompt: v, promptEmpty: !v });
  },

  onToggleTag(e) {
    const name = e.currentTarget.dataset.name;
    const styleTags = this.data.styleTags.map((t) =>
      t.name === name ? { ...t, active: !t.active } : t
    );
    // 把激活的风格词追加到提示词末尾
    let prompt = this.data.prompt.replace(/，?[，、]?(写实|动漫|电影感|梦幻|水彩|赛博朋克)风格?/g, '');
    const active = styleTags.filter((t) => t.active).map((t) => t.name);
    if (active.length) {
      prompt = (prompt.replace(/[，,。\s]+$/, '')) + '，' + active.join('、') + '风格';
    }
    this.setData({ styleTags, prompt });
  },

  onNegInput(e) {
    this.setData({ negInput: e.detail.value });
  },

  onAddNeg() {
    const w = (this.data.negInput || '').trim();
    if (!w) return;
    if (this.data.negWords.includes(w)) {
      this.setData({ negInput: '' });
      return;
    }
    this.setData({ negWords: this.data.negWords.concat(w), negInput: '' });
  },

  onRemoveNeg(e) {
    const word = e.currentTarget.dataset.word;
    this.setData({ negWords: this.data.negWords.filter((w) => w !== word) });
  },

  onGenerate() {
    if (!this.data.prompt.trim()) {
      wx.showToast({ title: '请先填写提示词', icon: 'none' });
      return;
    }
    this.setData({ generating: true, resultImage: '' });
    // 模拟 AI 生成（真实项目调用后端文生图接口）
    const seed = 'ai-' + this.data.prompt.length + Date.now() % 1000;
    setTimeout(() => {
      this.setData({
        generating: false,
        resultImage: `https://picsum.photos/seed/${seed}/600/750`,
      });
    }, 2500);
  },

  onPublish() {
    if (!this.data.resultImage) {
      wx.showToast({ title: '请先生成图片', icon: 'none' });
      return;
    }
    this.setData({ publishing: true });
    // 模拟发布保存
    setTimeout(() => {
      const work = {
        id: Date.now(),
        image: this.data.resultImage,
        prompt: this.data.prompt,
        likes: 0,
        liked: false,
        time: '刚刚',
      };
      const myWorks = wx.getStorageSync('myWorks') || [];
      wx.setStorageSync('myWorks', [work].concat(myWorks));

      // 标记刚发布，供首页置顶
      const app = getApp();
      app.globalData = app.globalData || {};
      app.globalData.justPublished = {
        image: work.image,
        prompt: work.prompt,
      };

      this.setData({ publishing: false });
      wx.showToast({ title: '发布成功', icon: 'success' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/home/index' });
      }, 800);
    }, 1000);
  },
});
