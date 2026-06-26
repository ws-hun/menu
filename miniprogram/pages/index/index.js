const app = getApp();

Page({
  data: {
    keyword: "",
    activeCategory: "all",
    categories: [
      { label: "全部", value: "all" },
      { label: "早餐", value: "早餐" },
      { label: "午餐", value: "午餐" },
      { label: "晚餐", value: "晚餐" },
      { label: "夜宵", value: "夜宵" }
    ],
    dishes: [],
    filteredDishes: [],
    recommendations: [],
    floatTip: {
      show: false,
      x: 0,
      y: 0
    }
  },

  async onLoad() {
    const user = await app.ensureAuth();
    if (!user) return;
    await this.loadDishes();
    await this.loadRecommendations();
    this.loaded = true;
  },

  async onShow() {
    this.setTabBarSelected();
    const user = app.globalData.user || (await app.ensureAuth());
    if (!user || !this.loaded) return;
    await this.loadDishes({ silent: true });
  },

  setTabBarSelected() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
  },

  async loadDishes(options = {}) {
    if (!options.silent) {
      wx.showLoading({ title: "加载菜单" });
    }
    try {
      const res = app.isDemoMode()
        ? { data: app.getDemoDishes().sort((a, b) => b.popularityScore - a.popularityScore) }
        : await wx.cloud.database().collection("dishes").orderBy("popularityScore", "desc").get();
      this.setData({
        dishes: res.data
      });
      this.applyFilter();
      if (!this.data.recommendations.length) {
        this.setData({
          recommendations: res.data.slice(0, 3)
        });
      }
    } finally {
      if (!options.silent) {
        wx.hideLoading();
      }
    }
  },

  async loadRecommendations() {
    if (app.isDemoMode()) {
      this.setData({
        recommendations: app.recommendDemoDishes()
      });
      return;
    }

    try {
      const res = await wx.cloud.callFunction({
        name: "recommendFood"
      });
      const dishes = (res.result && res.result.dishes) || [];
      if (dishes.length) {
        this.setData({
          recommendations: dishes
        });
      }
    } catch (err) {
      const backup = this.weightedPick(this.data.dishes, 3);
      this.setData({
        recommendations: backup
      });
    }
  },

  onRandomRecommend() {
    this.loadRecommendations();
    wx.vibrateShort({ type: "light" });
  },

  onCategoryTap(event) {
    this.setData({
      activeCategory: event.currentTarget.dataset.category
    });
    this.applyFilter();
  },

  onSearch(event) {
    this.setData({
      keyword: event.detail.value.trim()
    });
    this.applyFilter();
  },

  applyFilter() {
    const keyword = this.data.keyword.toLowerCase();
    const category = this.data.activeCategory;
    const filteredDishes = this.data.dishes.filter((dish) => {
      const matchCategory = category === "all" || dish.category === category;
      const matchKeyword = !keyword || dish.name.toLowerCase().indexOf(keyword) >= 0;
      return matchCategory && matchKeyword;
    });
    this.setData({ filteredDishes });
  },

  async addDish(event) {
    const dish = event.currentTarget.dataset.dish;
    try {
      await app.addToCart(dish);
      this.showFloatTip(event);
      wx.showToast({
        title: "已加入清单",
        icon: "success",
        duration: 700
      });
    } catch (err) {
      wx.showToast({
        title: "加入失败",
        icon: "none"
      });
    }
  },

  showFloatTip(event) {
    const touch = event.touches && event.touches[0];
    const x = touch ? touch.clientX : 320;
    const y = touch ? touch.clientY : 520;
    this.setData({
      floatTip: {
        show: true,
        x,
        y
      }
    });
    setTimeout(() => {
      this.setData({
        "floatTip.show": false
      });
    }, 680);
  },

  weightedPick(list, count) {
    const pool = list.slice();
    const result = [];
    while (pool.length && result.length < count) {
      const total = pool.reduce((sum, item) => sum + (item.popularityScore || 1), 0);
      let cursor = Math.random() * total;
      const index = pool.findIndex((item) => {
        cursor -= item.popularityScore || 1;
        return cursor <= 0;
      });
      result.push(pool.splice(Math.max(index, 0), 1)[0]);
    }
    return result;
  }
});
