const demo = require("./utils/demo");

App({
  globalData: {
    envId: "cloud1-d8g6ynvjud5a124fd",
    openid: "",
    user: null,
    cart: [],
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

      if (!result.authorized || !result.user) {
        wx.reLaunch({
          url: "/pages/forbidden/forbidden"
        });
        return null;
      }

      const user = result.user;
      this.globalData.user = user;
      return user;
    } catch (err) {
      wx.reLaunch({
        url: "/pages/forbidden/forbidden"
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

  getCart() {
    return this.globalData.cart || [];
  },

  setCart(cart) {
    this.globalData.cart = cart;
  },

  async fetchCart() {
    if (this.isDemoMode()) {
      return this.getCart();
    }

    const res = await wx.cloud.callFunction({
      name: "sharedCart",
      data: {
        action: "get"
      }
    });
    const result = res.result || {};
    if (!result.authorized) {
      wx.reLaunch({
        url: "/pages/forbidden/forbidden"
      });
      return [];
    }
    this.setCart(result.items || []);
    return this.getCart();
  },

  async addToCart(dish) {
    if (!this.isDemoMode()) {
      const res = await wx.cloud.callFunction({
        name: "sharedCart",
        data: {
          action: "add",
          dish
        }
      });
      const result = res.result || {};
      this.setCart(result.items || []);
      return this.getCart();
    }

    const cart = this.getCart().slice();
    const index = cart.findIndex((item) => item._id === dish._id);
    if (index >= 0) {
      cart[index].count += 1;
    } else {
      cart.push({
        _id: dish._id,
        name: dish.name,
        price: Number(dish.price),
        image: dish.image,
        category: dish.category,
        count: 1
      });
    }
    this.setCart(cart);
    return cart;
  },

  async updateCartCount(id, delta) {
    if (!this.isDemoMode()) {
      const res = await wx.cloud.callFunction({
        name: "sharedCart",
        data: {
          action: "update",
          id,
          delta
        }
      });
      const result = res.result || {};
      this.setCart(result.items || []);
      return this.getCart();
    }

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

  async clearCart() {
    if (!this.isDemoMode()) {
      const res = await wx.cloud.callFunction({
        name: "sharedCart",
        data: {
          action: "clear"
        }
      });
      const result = res.result || {};
      this.setCart(result.items || []);
      return this.getCart();
    }

    this.setCart([]);
    return [];
  }
});
