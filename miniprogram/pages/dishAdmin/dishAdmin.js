const app = getApp();

Page({
  data: {
    categories: ["热菜", "凉菜", "主食", "汤粥", "小吃", "甜品饮品"],
    difficultyOptions: ["简单", "普通", "麻烦"],
    categoryIndex: 0,
    difficultyIndex: 0,
    form: {
      name: "",
      price: "",
      description: "",
      category: "热菜",
      tags: "",
      difficulty: "简单",
      cookTime: "",
      popularityScore: "80",
      imageLocal: "",
      imageCloud: ""
    },
    dishes: [],
    editingId: "",
    submitting: false
  },

  async onLoad() {
    const user = await app.ensureAuth();
    if (!user) return;
    this.loadDishes();
  },

  onShow() {
    if (app.globalData.user) {
      this.loadDishes({ silent: true });
    }
  },

  async loadDishes(options = {}) {
    if (app.isDemoMode()) return;
    if (!options.silent) {
      wx.showLoading({ title: "读取菜品" });
    }
    try {
      const res = await wx.cloud.callFunction({
        name: "manageDish",
        data: {
          action: "list"
        }
      });
      this.setData({
        dishes: ((res.result && res.result.dishes) || []).map((dish) => this.normalizeDish(dish))
      });
    } catch (err) {
      wx.showToast({
        title: "读取失败",
        icon: "none"
      });
    } finally {
      if (!options.silent) {
        wx.hideLoading();
      }
    }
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

  onDescriptionInput(event) {
    this.setData({
      "form.description": event.detail.value
    });
  },

  onTagsInput(event) {
    this.setData({
      "form.tags": event.detail.value
    });
  },

  onCookTimeInput(event) {
    this.setData({
      "form.cookTime": event.detail.value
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

  onDifficultyChange(event) {
    const index = Number(event.detail.value);
    this.setData({
      difficultyIndex: index,
      "form.difficulty": this.data.difficultyOptions[index]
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
        this.cropDishImage(file.tempFilePath);
      }
    });
  },

  cropDishImage(path) {
    if (typeof wx.cropImage !== "function") {
      this.setDishImage(path);
      wx.showToast({
        title: "当前版本不支持裁剪",
        icon: "none"
      });
      return;
    }

    wx.cropImage({
      src: path,
      cropScale: "1:1",
      success: (res) => {
        this.setDishImage(res.tempFilePath);
      },
      fail: () => {
        wx.showToast({
          title: "已取消裁剪",
          icon: "none"
        });
      }
    });
  },

  setDishImage(path) {
    this.setData({
      "form.imageLocal": path,
      "form.imageCloud": ""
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
      const data = {
        name,
        price,
        description: form.description.trim(),
        image,
        category: form.category,
        tags: this.parseTags(form.tags),
        difficulty: form.difficulty,
        cookTime: form.cookTime.trim(),
        popularityScore: popularityScore > 0 ? popularityScore : 80
      };

      await wx.cloud.callFunction({
        name: "manageDish",
        data: {
          action: this.data.editingId ? "update" : "add",
          id: this.data.editingId,
          dish: data
        }
      });

      wx.showToast({ title: this.data.editingId ? "已保存" : "已加入菜单", icon: "success" });
      this.resetForm();
      await this.loadDishes({ silent: true });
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

  startEdit(event) {
    const id = event.currentTarget.dataset.id;
    const dish = this.data.dishes.find((item) => item._id === id);
    if (!dish) return;
    const categoryIndex = Math.max(0, this.data.categories.indexOf(dish.category));
    const difficulty = dish.difficulty || "简单";
    const difficultyIndex = Math.max(0, this.data.difficultyOptions.indexOf(difficulty));
    this.setData({
      editingId: id,
      categoryIndex,
      difficultyIndex,
      form: {
        name: dish.name || "",
        price: String(dish.price || ""),
        description: dish.description || "",
        category: dish.category || this.data.categories[categoryIndex],
        tags: (dish.tags || []).join("、"),
        difficulty,
        cookTime: dish.cookTime || "",
        popularityScore: String(dish.popularityScore || 80),
        imageLocal: dish.image || "",
        imageCloud: dish.image || ""
      }
    });
    wx.pageScrollTo({
      scrollTop: 0,
      duration: 220
    });
  },

  cancelEdit() {
    this.resetForm();
  },

  deleteDish(event) {
    const id = event.currentTarget.dataset.id;
    const name = event.currentTarget.dataset.name;
    wx.showModal({
      title: "删除菜品",
      content: `确定删除「${name}」吗？`,
      confirmText: "删除",
      confirmColor: "#f25561",
      success: async (res) => {
        if (!res.confirm) return;
        try {
          await wx.cloud.callFunction({
            name: "manageDish",
            data: {
              action: "delete",
              id
            }
          });
          if (this.data.editingId === id) {
            this.resetForm();
          }
          await this.loadDishes({ silent: true });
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
      tags: dish.tags || [],
      difficulty: dish.difficulty || "简单",
      cookTime: dish.cookTime || ""
    });
  },

  parseTags(value) {
    return String(value || "")
      .split(/[、,，\s]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 6);
  },

  resetForm() {
    this.setData({
      categoryIndex: 0,
      difficultyIndex: 0,
      editingId: "",
      form: {
        name: "",
        price: "",
        description: "",
        category: "热菜",
        tags: "",
        difficulty: "简单",
        cookTime: "",
        popularityScore: "80",
        imageLocal: "",
        imageCloud: ""
      }
    });
  }
});
