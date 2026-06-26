const app = getApp();

Page({
  data: {
    openid: ""
  },

  async onLoad() {
    await this.loadOpenid();
  },

  async loadOpenid() {
    if (app.isDemoMode()) {
      const openid = "demo-openid-local-preview";
      app.globalData.openid = openid;
      this.setData({ openid });
      return;
    }

    const res = await wx.cloud.callFunction({
      name: "login"
    });
    const result = res.result || {};
    const openid = result.openid;
    app.globalData.openid = openid;
    if (result.authorized && result.user) {
      app.globalData.user = result.user;
    }
    this.setData({ openid });
  },

  async retry() {
    await this.loadOpenid();
    if (app.isDemoMode()) {
      wx.reLaunch({
        url: "/pages/index/index"
      });
      return;
    }
    if (app.globalData.user) {
      wx.reLaunch({
        url: "/pages/index/index"
      });
    } else {
      wx.showToast({
        title: "仍未授权",
        icon: "none"
      });
    }
  },

  copyOpenid() {
    if (!this.data.openid) {
      wx.showToast({
        title: "还没读取到",
        icon: "none"
      });
      return;
    }
    wx.setClipboardData({
      data: this.data.openid
    });
  }
});
