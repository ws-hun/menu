const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const collection = db.collection("dishes");

exports.main = async (event = {}) => {
  const action = event.action || "list";

  if (action === "add") {
    return addDish(event.dish || {});
  }
  if (action === "update") {
    return updateDish(event.id, event.dish || {});
  }
  if (action === "delete") {
    return deleteDish(event.id);
  }

  return listDishes();
};

async function listDishes() {
  const res = await collection.orderBy("popularityScore", "desc").limit(100).get();
  return {
    dishes: (res.data || []).map((dish) =>
      Object.assign({}, dish, {
        category: normalizeCategory(dish.category),
        description: dish.description || "",
        tags: Array.isArray(dish.tags) ? dish.tags : [],
        difficulty: dish.difficulty || "简单",
        cookTime: dish.cookTime || ""
      })
    )
  };
}

async function addDish(dish) {
  const data = normalizeDish(dish);
  const res = await collection.add({
    data: Object.assign({}, data, {
      createTime: db.serverDate(),
      updateTime: db.serverDate()
    })
  });
  return {
    id: res._id
  };
}

async function updateDish(id, dish) {
  if (!id) {
    throw new Error("missing dish id");
  }
  await collection.doc(id).update({
    data: Object.assign({}, normalizeDish(dish), {
      updateTime: db.serverDate()
    })
  });
  return {
    id
  };
}

async function deleteDish(id) {
  if (!id) {
    throw new Error("missing dish id");
  }
  await collection.doc(id).remove();
  return {
    id
  };
}

function normalizeDish(dish) {
  return {
    name: String(dish.name || "").trim(),
    price: Number(dish.price || 0),
    description: String(dish.description || "").trim(),
    image: dish.image || "",
    category: normalizeCategory(dish.category),
    tags: normalizeTags(dish.tags),
    difficulty: dish.difficulty || "简单",
    cookTime: String(dish.cookTime || "").trim(),
    popularityScore: Number(dish.popularityScore || 80)
  };
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.map((item) => String(item).trim()).filter(Boolean).slice(0, 6);
  }
  return String(tags || "")
    .split(/[、,，\s]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function normalizeCategory(category) {
  const map = {
    "早餐": "主食",
    "午餐": "主食",
    "晚餐": "热菜",
    "夜宵": "小吃"
  };
  return map[category] || category || "热菜";
}
