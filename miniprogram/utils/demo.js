const dishes = [
  { _id: "demo-1", name: "虾仁滑蛋吐司", price: 22, image: "/assets/dishes/shrimp-toast.png", category: "主食", popularityScore: 88 },
  { _id: "demo-2", name: "豆乳燕麦杯", price: 16, image: "/assets/dishes/oat-cup.png", category: "甜品饮品", popularityScore: 72 },
  { _id: "demo-3", name: "牛油果鸡蛋贝果", price: 28, image: "/assets/dishes/bagel.png", category: "主食", popularityScore: 66 },
  { _id: "demo-4", name: "番茄牛腩饭", price: 36, image: "/assets/dishes/beef-rice.png", category: "主食", popularityScore: 96 },
  { _id: "demo-5", name: "照烧鸡腿饭", price: 32, image: "/assets/dishes/chicken-rice.png", category: "主食", popularityScore: 91 },
  { _id: "demo-6", name: "鲜虾云吞面", price: 30, image: "/assets/dishes/wonton-noodle.png", category: "主食", popularityScore: 77 },
  { _id: "demo-7", name: "芝士牛肉汉堡", price: 42, image: "/assets/dishes/burger.png", category: "主食", popularityScore: 82 },
  { _id: "demo-8", name: "蒜香黄油意面", price: 38, image: "/assets/dishes/pasta.png", category: "主食", popularityScore: 89 },
  { _id: "demo-9", name: "寿喜烧双人锅", price: 88, image: "/assets/dishes/sukiyaki.png", category: "热菜", popularityScore: 98 },
  { _id: "demo-10", name: "脆皮炸鸡拼盘", price: 48, image: "/assets/dishes/fried-chicken.png", category: "小吃", popularityScore: 93 },
  { _id: "demo-11", name: "热辣小龙虾", price: 68, image: "/assets/dishes/crayfish.png", category: "热菜", popularityScore: 85 },
  { _id: "demo-12", name: "草莓奶油松饼", price: 26, image: "/assets/dishes/pancake.png", category: "甜品饮品", popularityScore: 70 }
];

function createDemoOrders() {
  const now = Date.now();
  return [
    createOrder("demo-order-1", now - 1 * 24 * 60 * 60 * 1000, [dishes[3], dishes[7]], [1, 1], "开心", "共享点菜"),
    createOrder("demo-order-2", now - 2 * 24 * 60 * 60 * 1000, [dishes[8]], [1], "想吃好的", "共享点菜"),
    createOrder("demo-order-3", now - 4 * 24 * 60 * 60 * 1000, [dishes[4], dishes[11]], [2, 1], "普通", "共享点菜"),
    createOrder("demo-order-4", now - 6 * 24 * 60 * 60 * 1000, [dishes[0], dishes[1]], [1, 1], "开心", "共享点菜")
  ];
}

function createOrder(id, time, list, counts, mood, type) {
  const items = list.map((dish, index) => ({
    dishId: dish._id,
    name: dish.name,
    price: dish.price,
    image: dish.image,
    category: dish.category,
    count: counts[index]
  }));
  const total = items.reduce((sum, item) => sum + item.price * item.count, 0);
  return {
    _id: id,
    openid: "demo-openid-local-preview",
    items,
    total,
    createTime: new Date(time),
    mood,
    type
  };
}

function weightedPick(list, count) {
  const pool = list.slice();
  const result = [];
  while (pool.length && result.length < count) {
    const total = pool.reduce((sum, item) => sum + Number(item.popularityScore || 1), 0);
    let cursor = Math.random() * total;
    let selectedIndex = 0;
    for (let i = 0; i < pool.length; i += 1) {
      cursor -= Number(pool[i].popularityScore || 1);
      if (cursor <= 0) {
        selectedIndex = i;
        break;
      }
    }
    result.push(pool.splice(selectedIndex, 1)[0]);
  }
  return result;
}

module.exports = {
  dishes,
  createDemoOrders,
  weightedPick
};
