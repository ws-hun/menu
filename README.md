# 情侣专属点餐 + 生活记录小程序

微信原生小程序 + 微信云开发 CloudBase 项目。面向两个人使用，包含点餐、购物车、订单时间线、情侣统计看板、随机推荐和白名单权限。

## 项目结构

```text
.
├── cloudfunctions
│   ├── login
│   └── recommendFood
├── docs
│   ├── database.md
│   ├── dishes.seed.json
│   └── users.example.json
├── miniprogram
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   └── pages
│       ├── cart
│       ├── forbidden
│       ├── index
│       ├── me
│       ├── order
│       └── stats
└── project.config.json
```

## 页面

- `pages/index`：智能菜单，分类筛选、搜索、今日推荐、加购 +1 动效
- `pages/cart`：两个人共享的待做饭清单，女朋友点菜后男朋友可同步看到，支持数量增减、清空和完成记录
- `pages/order`：订单时间线，展开详情，按时间范围筛选
- `pages/stats`：情侣数据看板，餐数、Top 3 菜、平均消费、近 7 天趋势图
- `pages/me`：头像、openid、情侣身份、今日消费统计
- `pages/forbidden`：非白名单用户拒绝页

## 云函数

- `login`：使用 `cloud.getWXContext()` 返回 `openid`
- `recommendFood`：从 `dishes` 集合读取菜品，按 `popularityScore` 做加权随机，返回 3 个推荐菜
- `sharedCart`：维护两个人共同可见的“待做饭清单”，加菜、增减、清空都走云函数

## 运行步骤

### 本地预览

当前 `miniprogram/app.js` 中 `envId` 默认为 `your-env-id`，项目会自动进入本地预览模式：菜单、推荐、订单和统计使用 `miniprogram/utils/demo.js` 的本地数据，不需要先开通云开发。适合先看 UI 和交互效果。

### 云开发运行

1. 用微信开发者工具导入本目录。
2. 在 `miniprogram/app.js` 中把 `globalData.envId` 改成你的云开发环境 ID。
3. 在开发者工具中开通云开发，并确保云函数根目录识别为 `cloudfunctions`。
4. 右键 `cloudfunctions/login`，选择“上传并部署：云端安装依赖”。
5. 右键 `cloudfunctions/recommendFood`，选择“上传并部署：云端安装依赖”。
6. 在云数据库中创建 `users`、`dishes`、`orders`、`sharedCarts` 集合。
7. 先运行小程序，进入拒绝页后复制当前 `openid`。
8. 将两个人的 openid 写入 `users` 集合，参考 [docs/users.example.json](docs/users.example.json)。
9. 将 [docs/dishes.seed.jsonl](docs/dishes.seed.jsonl) 导入 `dishes` 集合。
10. 重新编译或点击拒绝页“重新检查”进入小程序。

## 权限逻辑

应用启动后页面调用 `app.ensureAuth()`：

1. 调用 `login` 云函数。
2. 云函数用 `cloud.getWXContext()` 获取当前微信用户 `openid`。
3. 小程序查询 `users` 集合。
4. 查询到用户则进入业务页面，并缓存 `user` 和 `openid`。
5. 查询不到则 `reLaunch` 到 `pages/forbidden`。

## 数据流

菜单页从 `dishes` 读取菜品。加菜时通过 `sharedCart` 云函数写入 `sharedCarts/current`，两个人打开“待做饭清单”都会看到同一份数据。完成做饭后，购物车页将菜品快照、总价、心情和 `type: "共享点菜"` 写入 `orders`，并清空共享清单。订单页和统计页从 `orders` 读取并在前端聚合展示。

## UI 设计说明

整体风格参考美团的信息效率、小红书的轻生活质感和 Notion dashboard 的数据面板感：

- 大量使用白色卡片、暖色背景、柔和阴影和圆角，保持移动端亲和感。
- 关键按钮使用珊瑚红到粉红的渐变，形成一致的主操作识别。
- 首页 hero 使用食物照片，强化第一屏产品感。
- 加购使用 `+1` 飘动动画，数量增减使用按压缩放反馈。
- 订单记录采用时间轴 UI，强化“生活记录”属性。
- 统计页采用指标卡、排行榜进度条和近 7 天趋势图，形成轻量数据看板。

## 注意

- 本项目不包含支付系统。
- 本项目不接入第三方服务。
- 示例图片为项目内置本地 PNG，正式使用可替换为云存储图片 URL。
- 如需两个人都能看到完整共同统计，数据库权限需要允许白名单用户读取共同 `orders` 数据。
