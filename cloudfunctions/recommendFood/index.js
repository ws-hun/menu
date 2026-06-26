const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async () => {
  const res = await db.collection("dishes").limit(100).get();
  const dishes = res.data || [];
  return {
    dishes: weightedPick(dishes, 3)
  };
};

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
