const app = getApp();

Page({
  data: {
    orders: [],
    dateFilter: "all",
    dateFilters: [
      { label: "全部时间", value: "all" },
      { label: "近7天", value: "7" },
      { label: "近30天", value: "30" }
    ]
  },

  async onLoad() {
    const user = await app.ensureAuth();
    if (!user) return;
  },

  onShow() {
    this.setTabBarSelected();
    if (app.globalData.user) {
      this.loadOrders();
    }
  },

  setTabBarSelected() {
    if (typeof this.getTabBar === "function" && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
  },

  async loadOrders() {
    wx.showLoading({ title: "读取记录" });
    try {
      let rawOrders = [];
      if (app.isDemoMode()) {
        rawOrders = app.getDemoOrders().sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
      } else {
        const db = wx.cloud.database();
        const query = db.collection("orders");
        const res = await query.orderBy("createTime", "desc").limit(100).get();
        rawOrders = res.data;
      }
      const orders = rawOrders
        .filter((order) => this.matchDate(order))
        .map((order) => this.normalizeOrder(order));
      this.setData({ orders });
    } finally {
      wx.hideLoading();
    }
  },

  matchDate(order) {
    if (this.data.dateFilter === "all") return true;
    const raw = order.createTime;
    const time = raw instanceof Date ? raw.getTime() : new Date(raw).getTime();
    const days = Number(this.data.dateFilter);
    return Date.now() - time <= days * 24 * 60 * 60 * 1000;
  },

  normalizeOrder(order) {
    const items = (order.items || []).map((item) =>
      Object.assign({}, item, {
        lineTotal: (Number(item.price) * Number(item.count)).toFixed(2)
      })
    );
    const names = items.map((item) => item.name).slice(0, 2).join("、");
    return Object.assign({}, order, {
      total: Number(order.total || 0).toFixed(2),
      dateText: this.formatDate(order.createTime),
      summary: names + (items.length > 2 ? " 等" : ""),
      mealImage: order.mealImage || "",
      items,
      expanded: false
    });
  },

  formatDate(value) {
    const date = value instanceof Date ? value : new Date(value);
    const pad = (num) => String(num).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  },

  changeDateFilter(event) {
    this.setData({
      dateFilter: event.currentTarget.dataset.value
    });
    this.loadOrders();
  },

  toggleExpand(event) {
    const id = event.currentTarget.dataset.id;
    const orders = this.data.orders.map((order) =>
      order._id === id
        ? Object.assign({}, order, {
            expanded: !order.expanded
          })
        : order
    );
    this.setData({ orders });
  },

  deleteOrder(event) {
    const id = event.currentTarget.dataset.id;
    wx.showModal({
      title: "删除记录",
      content: "确定删除这条吃饭记录吗？删除后统计也会同步变化。",
      confirmText: "删除",
      confirmColor: "#f25561",
      success: async (res) => {
        if (!res.confirm) return;
        try {
          if (app.isDemoMode()) {
            app.deleteDemoOrder(id);
          } else {
            await wx.cloud.database().collection("orders").doc(id).remove();
          }
          this.setData({
            orders: this.data.orders.filter((order) => order._id !== id)
          });
          wx.showToast({
            title: "已删除",
            icon: "success"
          });
        } catch (err) {
          wx.showToast({
            title: "删除失败",
            icon: "none"
          });
        }
      }
    });
  }
});
