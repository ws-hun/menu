const demo = require("./utils/demo");

App({
  globalData: {
    envId: "cloud1-d8g6ynvjud5a124fd",
    openid: "",
    user: null,
    cart: [],
    cartSyncingCount: 0,
    cartSyncTimer: null,
    demoOrders: []
  },

  onLaunch() {
    this.globalData.demoOrders = wx.getStorageSync("demoOrders") || demo.createDemoOrders();

    if (this.isDemoMode()) {
      return;
    }

    wx.cloud.init({
      env: this.globalData.envId,
      traceUser: true
    });
  },

  isDemoMode() {
    return !wx.cloud || !this.globalData.envId || this.globalData.envId === "your-env-id";
  },

  async ensureAuth() {
    if (this.globalData.user) {
      return this.globalData.user;
    }

    if (this.isDemoMode()) {
      const user = {
        _id: "demo-user",
        openid: "demo-openid-local-preview",
        name: "本地预览",
        role: "boyfriend"
      };
      this.globalData.openid = user.openid;
      this.globalData.user = user;
      return user;
    }

    try {
      const loginRes = await wx.cloud.callFunction({
        name: "login"
      });
      const result = loginRes.result || {};
      const openid = result.openid;
      this.globalData.openid = openid;

      const user = result.user || {
        openid,
        name: "体验用户",
        role: "guest"
      };
      this.globalData.user = user;
      return user;
    } catch (err) {
      wx.showToast({
        title: "登录失败",
        icon: "none"
      });
      return null;
    }
  },

  getDemoDishes() {
    return demo.dishes.slice();
  },

  recommendDemoDishes() {
    return demo.weightedPick(demo.dishes, 3);
  },

  getDemoOrders() {
    return (this.globalData.demoOrders || []).slice();
  },

  saveDemoOrder(order) {
    const orders = [order].concat(this.getDemoOrders());
    this.globalData.demoOrders = orders;
    wx.setStorageSync("demoOrders", orders);
  },

  deleteDemoOrder(id) {
    const orders = this.getDemoOrders().filter((order) => order._id !== id);
    this.globalData.demoOrders = orders;
    wx.setStorageSync("demoOrders", orders);
    return orders;
  },

  getCart() {
    return this.globalData.cart || [];
  },

  setCart(cart) {
    this.globalData.cart = cart;
  },

  isCartSyncing() {
    return this.globalData.cartSyncingCount > 0 || Boolean(this.globalData.cartSyncTimer);
  },

  beginCartSync() {
    this.globalData.cartSyncingCount += 1;
  },

  endCartSync() {
    this.globalData.cartSyncingCount = Math.max(0, this.globalData.cartSyncingCount - 1);
  },

  async fetchCart(options = {}) {
    if (this.isDemoMode()) {
      return this.getCart();
    }
    if (this.isCartSyncing() && !options.force) {
      return this.getCart();
    }

    const res = await wx.cloud.callFunction({
      name: "sharedCart",
      data: {
        action: "get"
      }
    });
    const result = res.result || {};
    this.setCart(result.items || []);
    return this.getCart();
  },

  addToCart(dish) {
    const cart = this.addLocalCart(dish);
    if (!this.isDemoMode()) {
      this.scheduleCartSync();
    }
    return cart;
  },

  addLocalCart(dish) {
    const cart = this.getCart().slice();
    const index = cart.findIndex((item) => item._id === dish._id);
    if (index >= 0) {
      cart[index] = Object.assign({}, cart[index], {
        count: Number(cart[index].count || 0) + 1
      });
    } else {
      cart.push({
        _id: dish._id,
        name: dish.name,
        price: Number(dish.price),
        image: dish.image,
        category: dish.category,
        description: dish.description || "",
        tags: dish.tags || [],
        difficulty: dish.difficulty || "",
        cookTime: dish.cookTime || "",
        addedByOpenid: this.globalData.openid || "",
        addedByName: (this.globalData.user && this.globalData.user.name) || "体验用户",
        count: 1
      });
    }
    this.setCart(cart);
    return cart;
  },

  updateCartCount(id, delta) {
    const cart = this.updateLocalCartCount(id, delta);
    if (!this.isDemoMode()) {
      this.scheduleCartSync();
    }
    return cart;
  },

  updateLocalCartCount(id, delta) {
    const cart = this.getCart()
      .map((item) => {
        if (item._id === id) {
          return Object.assign({}, item, {
            count: Math.max(0, item.count + delta)
          });
        }
        return item;
      })
      .filter((item) => item.count > 0);
    this.setCart(cart);
    return cart;
  },

  clearCart() {
    this.setCart([]);
    if (!this.isDemoMode()) {
      this.scheduleCartSync();
    }
    return [];
  },

  scheduleCartSync() {
    if (this.globalData.cartSyncTimer) {
      clearTimeout(this.globalData.cartSyncTimer);
    }
    this.globalData.cartSyncTimer = setTimeout(() => {
      this.globalData.cartSyncTimer = null;
      this.syncSharedCart({
        action: "replace",
        items: this.getCart()
      });
    }, 250);
  },

  syncSharedCart(data) {
    this.beginCartSync();
    wx.cloud
      .callFunction({
        name: "sharedCart",
        data
      })
      .then((res) => {
        const result = res.result || {};
        if (Array.isArray(result.items)) {
          this.setCart(result.items);
        }
      })
      .catch(() => {
        wx.showToast({
          title: "同步失败",
          icon: "none"
        });
        this.fetchCart({ force: true }).catch(() => {});
      })
      .finally(() => {
        this.endCartSync();
      });
  }
});
