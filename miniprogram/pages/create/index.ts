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
    if (this.data.generating) return
    if (!this.data.prompt.trim()) {
      wx.showToast({ title: '请先填写提示词', icon: 'none' });
      return;
    }
    this.setData({ generating: true, resultImage: '' });

    wx.cloud.callFunction({
      name: 'api',
      data: {
        action: 'generateImage',
        prompt: this.data.prompt,
        negWords: this.data.negWords,
      },
      success: (res: any) => {
        const r = res.result || {};
        if (r.code === 'OK' && (r.imageUrl || r.b64)) {
          // 优先用 url；如果是 base64 则拼成 data URI
          const img = r.imageUrl ? r.imageUrl : ('data:image/png;base64,' + r.b64);
          this.setData({ generating: false, resultImage: img });
        } else {
          this.setData({ generating: false });
          wx.showModal({
            title: '生成失败',
            content: r.message || '请稍后重试',
            showCancel: false,
          });
        }
      },
      fail: (err) => {
        console.error('生成图片失败', err);
        this.setData({ generating: false });
        wx.showToast({ title: '网络错误，生成失败', icon: 'none' });
      },
    });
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
