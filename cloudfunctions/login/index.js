const cloud = require("wx-server-sdk");

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async () => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const userRes = await db.collection("users").where({ openid }).limit(1).get();
  const user = userRes.data[0] || null;

  return {
    openid,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
    authorized: Boolean(user),
    user
  };
};
