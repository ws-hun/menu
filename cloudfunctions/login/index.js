const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async () => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  let user = null;

  try {
    const userRes = await db.collection("users").where({ openid }).limit(1).get();
    user = userRes.data[0] || null;
  } catch (err) {
    user = null;
  }

  return {
    openid,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
    authorized: true,
    user: user || {
      openid,
      name: "体验用户",
      role: "guest"
    }
  };
};
