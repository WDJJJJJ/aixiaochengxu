Component({
  data: {
    active: 'home',
  },
  methods: {
    onChange(e) {
      const value = e.detail.value;
      this.setData({ active: value });
      const url = value === 'home' ? '/pages/home/index' : '/pages/profile/index';
      wx.switchTab({ url });
    },
  },
});
