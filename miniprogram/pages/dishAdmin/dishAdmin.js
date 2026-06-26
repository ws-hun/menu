const app = getApp();

Page({
  data: {
    categories: ["早餐", "午餐", "晚餐", "夜宵"],
    categoryIndex: 1,
    form: {
      name: "",
      price: "",
      category: "午餐",
      popularityScore: "80",
      imageLocal: "",
      imageCloud: ""
    },
    submitting: false
  },

  async onLoad() {
    const user = await app.ensureAuth();
    if (!user) return;
  },

  onNameInput(event) {
    this.setData({
      "form.name": event.detail.value
    });
  },

  onPriceInput(event) {
    this.setData({
      "form.price": event.detail.value
    });
  },

  onScoreInput(event) {
    this.setData({
      "form.popularityScore": event.detail.value
    });
  },

  onCategoryChange(event) {
    const index = Number(event.detail.value);
    this.setData({
      categoryIndex: index,
      "form.category": this.data.categories[index]
    });
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ["image"],
      sourceType: ["album", "camera"],
      sizeType: ["compressed"],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (!file) return;
        this.setData({
          "form.imageLocal": file.tempFilePath,
          "form.imageCloud": ""
        });
      }
    });
  },

  async submitDish() {
    if (this.data.submitting) return;

    const form = this.data.form;
    const name = form.name.trim();
    const price = Number(form.price);
    const popularityScore = Number(form.popularityScore || 80);

    if (!name) {
      wx.showToast({ title: "先填菜名", icon: "none" });
      return;
    }
    if (!price || price <= 0) {
      wx.showToast({ title: "价格不正确", icon: "none" });
      return;
    }
    if (!form.imageLocal && !form.imageCloud) {
      wx.showToast({ title: "先选图片", icon: "none" });
      return;
    }
    if (app.isDemoMode()) {
      wx.showToast({ title: "请先配置云环境", icon: "none" });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: "保存中" });

    try {
      const image = form.imageCloud || (await this.uploadDishImage(form.imageLocal));
      const db = wx.cloud.database();
      await db.collection("dishes").add({
        data: {
          name,
          price,
          image,
          category: form.category,
          popularityScore: popularityScore > 0 ? popularityScore : 80,
          createTime: db.serverDate()
        }
      });

      wx.showToast({ title: "已加入菜单", icon: "success" });
      this.resetForm();
      setTimeout(() => {
        wx.switchTab({
          url: "/pages/index/index"
        });
      }, 700);
    } catch (err) {
      wx.showToast({
        title: "保存失败",
        icon: "none"
      });
    } finally {
      wx.hideLoading();
      this.setData({ submitting: false });
    }
  },

  uploadDishImage(path) {
    const extMatch = path.match(/\.[a-zA-Z0-9]+$/);
    const ext = extMatch ? extMatch[0] : ".jpg";
    const cloudPath = `dishes/${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
    return wx.cloud
      .uploadFile({
        cloudPath,
        filePath: path
      })
      .then((res) => res.fileID);
  },

  resetForm() {
    this.setData({
      categoryIndex: 1,
      form: {
        name: "",
        price: "",
        category: "午餐",
        popularityScore: "80",
        imageLocal: "",
        imageCloud: ""
      }
    });
  }
});
