Component({
  data: {
    selected: 0,
    color: "#8c7d77",
    selectedColor: "#f25561",
    list: [
      {
        pagePath: "/pages/index/index",
        text: "菜单",
        iconPath: "/assets/tabbar/menu.png",
        selectedIconPath: "/assets/tabbar/menu-active.png"
      },
      {
        pagePath: "/pages/cart/cart",
        text: "清单",
        iconPath: "/assets/tabbar/cart.png",
        selectedIconPath: "/assets/tabbar/cart-active.png"
      },
      {
        pagePath: "/pages/order/order",
        text: "记录",
        iconPath: "/assets/tabbar/order.png",
        selectedIconPath: "/assets/tabbar/order-active.png"
      },
      {
        pagePath: "/pages/stats/stats",
        text: "统计",
        iconPath: "/assets/tabbar/stats.png",
        selectedIconPath: "/assets/tabbar/stats-active.png"
      },
      {
        pagePath: "/pages/me/me",
        text: "我的",
        iconPath: "/assets/tabbar/me.png",
        selectedIconPath: "/assets/tabbar/me-active.png"
      }
    ]
  },

  methods: {
    switchTab(event) {
      const index = event.currentTarget.dataset.index;
      const path = event.currentTarget.dataset.path;
      this.setData({ selected: index });
      wx.switchTab({
        url: path
      });
    }
  }
});
