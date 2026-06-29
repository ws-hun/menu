const app = getApp();

Page({
  data: {
    cart: [],
    groups: [],
    total: "0.00",
    totalCount: 0,
    mood: "开心",
    moods: ["开心", "普通", "想吃好的"],
    submitting: false
  },

  async onLoad() {
    const user = await app.ensureAuth();
    if (!user) return;
  },

  onShow() {
    this.setTabBarSelected();
    this.refreshCart();
    this.startPolling();
  },

  onHide() {
    this.stopPolling();
  },

  onUnload() {
    this.stopPolling();
  },

  setTabBarSelected() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  async refreshCart() {
    const cart = await app.fetchCart();
    this.applyCart(cart);
  },

  applyCart(cart) {
    const total = cart.reduce((sum, item) => sum + item.price * item.count, 0);
    const totalCount = cart.reduce((sum, item) => sum + Number(item.count || 0), 0);
    const groupMap = {};
    cart.forEach((item) => {
      const category = item.category || "其他";
      if (!groupMap[category]) groupMap[category] = [];
      groupMap[category].push(item);
    });
    const groups = Object.keys(groupMap).map((category) => ({
      category,
      items: groupMap[category]
    }));
    this.setData({
      cart,
      groups,
      total: total.toFixed(2),
      totalCount
    });
  },

  startPolling() {
    this.stopPolling();
    this.pollTimer = setInterval(() => {
      this.refreshCart();
    }, 8000);
  },

  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  },

  increase(event) {
    const cart = app.updateCartCount(event.currentTarget.dataset.id, 1);
    this.applyCart(cart);
    wx.vibrateShort({ type: "light" });
  },

  decrease(event) {
    const cart = app.updateCartCount(event.currentTarget.dataset.id, -1);
    this.applyCart(cart);
    wx.vibrateShort({ type: "light" });
  },

  clearCart() {
    if (!this.data.cart.length) return;
    wx.showModal({
      title: "清空清单",
      content: "确定清空这份待做饭清单吗？",
      confirmText: "清空",
      confirmColor: "#ff5f66",
      success: async (res) => {
        if (res.confirm) {
          const cart = app.clearCart();
          this.applyCart(cart);
        }
      }
    });
  },

  selectMood(event) {
    this.setData({
      mood: event.currentTarget.dataset.mood
    });
  },

  goMenu() {
    wx.switchTab({
      url: "/pages/index/index"
    });
  },

  async submitOrder() {
    if (!this.data.cart.length || this.data.submitting) return;
    this.setData({ submitting: true });
    try {
      const items = this.data.cart.map((item) => ({
        dishId: item._id,
        name: item.name,
        price: item.price,
        image: item.image,
        category: item.category,
        description: item.description || "",
        count: item.count
      }));
      const orderData = {
        openid: app.globalData.openid,
        items,
        total: Number(this.data.total),
        createTime: new Date(),
        mood: this.data.mood,
        type: "共享点菜"
      };

      if (app.isDemoMode()) {
        app.saveDemoOrder(
          Object.assign({}, orderData, {
            _id: `demo-order-${Date.now()}`
          })
        );
      } else {
        const db = wx.cloud.database();
        await db.collection("orders").add({
          data: {
            openid: app.globalData.openid,
            items,
            total: Number(this.data.total),
            createTime: db.serverDate(),
            mood: this.data.mood,
            type: "共享点菜"
          }
        });
      }
      await app.clearCart();
      this.refreshCart();
      wx.showToast({
        title: "已记录",
        icon: "success"
      });
      setTimeout(() => {
        wx.switchTab({
          url: "/pages/order/order"
        });
      }, 700);
    } catch (err) {
      wx.showToast({
        title: "下单失败",
        icon: "error"
      });
    } finally {
      this.setData({ submitting: false });
    }
  }
});
