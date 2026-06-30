const app = getApp();

Page({
  data: {
    id: "",
    dish: null
  },

  async onLoad(options) {
    const user = await app.ensureAuth();
    if (!user) return;
    const id = options.id || "";
    this.setData({ id });
    this.loadDish(id);
  },

  async loadDish(id) {
    if (!id) return;
    wx.showLoading({ title: "读取菜品" });
    try {
      const dish = app.isDemoMode()
        ? app.getDemoDishes().find((item) => item._id === id)
        : (await wx.cloud.database().collection("dishes").doc(id).get()).data;
      if (!dish) {
        wx.showToast({ title: "菜品不存在", icon: "none" });
        return;
      }
      this.setData({
        dish: this.normalizeDish(dish)
      });
    } catch (err) {
      wx.showToast({
        title: "读取失败",
        icon: "none"
      });
    } finally {
      wx.hideLoading();
    }
  },

  addToCart() {
    if (!this.data.dish) return;
    app.addToCart(this.data.dish);
    wx.vibrateShort({ type: "light" });
    wx.showToast({
      title: "已加入清单",
      icon: "success",
      duration: 600
    });
  },

  goBack() {
    wx.navigateBack({
      fail: () => {
        wx.switchTab({
          url: "/pages/index/index"
        });
      }
    });
  },

  normalizeDish(dish) {
    const categoryMap = {
      早餐: "主食",
      午餐: "主食",
      晚餐: "热菜",
      夜宵: "小吃"
    };
    return Object.assign({}, dish, {
      category: categoryMap[dish.category] || dish.category || "热菜",
      description: dish.description || "",
      tags: dish.tags || [],
      difficulty: dish.difficulty || "简单",
      cookTime: dish.cookTime || ""
    });
  }
});
