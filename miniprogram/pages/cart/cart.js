const app = getApp();

Page({
  data: {
    cart: [],
    groups: [],
    total: "0.00",
    totalCount: 0,
    mood: "开心",
    moods: ["开心", "普通", "想吃好的"],
    mealImageLocal: "",
    mealImageCloud: "",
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

  chooseMealImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ["image"],
      sourceType: ["album", "camera"],
      sizeType: ["compressed"],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        this.setData({
          mealImageLocal: file.tempFilePath,
          mealImageCloud: ""
        });
      }
    });
  },

  removeMealImage() {
    this.setData({
      mealImageLocal: "",
      mealImageCloud: ""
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
        tags: item.tags || [],
        difficulty: item.difficulty || "",
        cookTime: item.cookTime || "",
        addedByOpenid: item.addedByOpenid || "",
        addedByName: item.addedByName || "",
        count: item.count
      }));
      const orderData = {
        openid: app.globalData.openid,
        items,
        total: Number(this.data.total),
        createTime: new Date(),
        mood: this.data.mood,
        type: "共享点菜",
        mealImage: this.data.mealImageLocal || this.data.mealImageCloud
      };

      if (app.isDemoMode()) {
        app.saveDemoOrder(
          Object.assign({}, orderData, {
            _id: `demo-order-${Date.now()}`
          })
        );
      } else {
        const db = wx.cloud.database();
        const mealImage = this.data.mealImageCloud || (this.data.mealImageLocal ? await this.uploadMealImage(this.data.mealImageLocal) : "");
        await db.collection("orders").add({
          data: {
            openid: app.globalData.openid,
            items,
            total: Number(this.data.total),
            createTime: db.serverDate(),
            mood: this.data.mood,
            type: "共享点菜",
            mealImage
          }
        });
      }
      await app.clearCart();
      this.setData({
        mealImageLocal: "",
        mealImageCloud: ""
      });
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
  },

  uploadMealImage(path) {
    const extMatch = path.match(/\.[a-zA-Z0-9]+$/);
    const ext = extMatch ? extMatch[0] : ".jpg";
    const cloudPath = `meals/${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
    return wx.cloud
      .uploadFile({
        cloudPath,
        filePath: path
      })
      .then((res) => res.fileID);
  }
});
