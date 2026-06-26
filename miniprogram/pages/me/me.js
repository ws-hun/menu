const app = getApp();

Page({
  data: {
    user: {},
    openid: "",
    roleText: "",
    avatarUrl: "/assets/hero/hero-food.png",
    todayTotal: "0.00",
    todayCount: 0
  },

  async onLoad() {
    const user = await app.ensureAuth();
    if (!user) return;
    this.applyUser(user);
  },

  onShow() {
    this.setTabBarSelected();
    if (app.globalData.user) {
      this.applyUser(app.globalData.user);
      this.loadTodayStats();
    }
  },

  setTabBarSelected() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 4 });
    }
  },

  applyUser(user) {
    this.setData({
      user,
      openid: app.globalData.openid,
      roleText: user.role === "girlfriend" ? "她" : user.role === "boyfriend" ? "我" : "体验"
    });
  },

  async loadTodayStats() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    let orders = [];
    if (app.isDemoMode()) {
      orders = app.getDemoOrders().filter((order) => new Date(order.createTime) >= start);
    } else {
      const db = wx.cloud.database();
      const _ = db.command;
      const res = await db
        .collection("orders")
        .where({
          createTime: _.gte(start)
        })
        .get();
      orders = res.data;
    }
    const todayTotal = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    this.setData({
      todayTotal: todayTotal.toFixed(2),
      todayCount: orders.length
    });
  },

  goMenu() {
    wx.switchTab({
      url: "/pages/index/index"
    });
  },

  goDishAdmin() {
    wx.navigateTo({
      url: "/pages/dishAdmin/dishAdmin"
    });
  }
});
