# 情侣专属点餐 + 生活记录小程序

微信原生小程序 + 微信云开发 CloudBase 项目。面向两个人体验版使用，核心场景是：一方点菜，另一方看到共享做饭清单，然后完成并记录这顿饭。

## 当前功能

- 首页菜单：左侧菜品分类，右侧单列菜品，支持搜索、今日推荐、加菜 +1 动效。
- 菜品详情：点击菜品进入详情页，查看大图、分类、价格、说明、口味标签、难度和预计耗时。
- 共享清单：两个人共用一份“待做饭清单”，支持数量增减、清空、完成并记录。
- 谁点的：清单里显示每道菜是谁加的。
- 菜单管理：在小程序内新增、编辑、删除菜品，支持上传菜品图片和维护菜品说明。
- 订单记录：时间线展示吃过的饭，支持展开详情和时间筛选。
- 做饭照片：完成记录时可上传成品照片，记录页展开后展示。
- 数据统计：一起吃过多少顿、最常吃 Top 3、平均消费、本月统计、近 7 天趋势图。
- 个人中心：显示 openid、身份信息、今日消费统计和菜单管理入口。

## 项目结构

```text
.
├── cloudfunctions
│   ├── login
│   ├── manageDish
│   ├── recommendFood
│   └── sharedCart
├── docs
│   ├── database.md
│   ├── dishes.import.json
│   ├── dishes.seed.json
│   ├── dishes.seed.jsonl
│   └── users.example.json
├── miniprogram
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   ├── assets
│   ├── custom-tab-bar
│   ├── pages
│   │   ├── cart
│   │   ├── dishDetail
│   │   ├── dishAdmin
│   │   ├── forbidden
│   │   ├── index
│   │   ├── me
│   │   ├── order
│   │   └── stats
│   └── utils
└── project.config.json
```

## 页面说明

- `pages/index`：菜单首页，分类、搜索、推荐和加菜。
- `pages/dishDetail`：菜品详情，展示大图、分类、价格、说明和加入清单按钮。
- `pages/cart`：共享待做饭清单，完成后写入记录。
- `pages/dishAdmin`：菜品管理，新增、编辑、删除菜品。
- `pages/order`：吃饭记录时间线。
- `pages/stats`：情侣数据看板。
- `pages/me`：个人中心和菜单管理入口。
- `pages/forbidden`：保留的登录信息页，当前不再作为访问拦截页使用。

## 分类

菜品按做饭场景分类：

```text
热菜 / 凉菜 / 主食 / 汤粥 / 小吃 / 甜品饮品
```

旧数据兼容映射：

```text
早餐 -> 主食
午餐 -> 主食
晚餐 -> 热菜
夜宵 -> 小吃
```

## 云函数

- `login`：使用 `cloud.getWXContext()` 获取 `openid`，不再做访问拦截。
- `recommendFood`：从 `dishes` 和最近订单读取数据，按热度与历史偏好加权推荐 3 个菜。
- `sharedCart`：维护 `sharedCarts/current`，用于两个人同步待做饭清单。
- `manageDish`：菜品管理云函数，负责查询、新增、编辑、删除 `dishes`。

## 云数据库

需要创建这些集合：

- `dishes`：菜品库
- `orders`：吃饭记录
- `sharedCarts`：共享待做饭清单
- `users`：可选资料表，用于显示昵称和身份；不再用于拦截访问

详细结构见 [docs/database.md](docs/database.md)。

## 运行步骤

1. 用微信开发者工具导入本目录。
2. 确认 `miniprogram/app.js` 中 `globalData.envId` 是你的云开发环境 ID。
3. 在云开发控制台创建数据库集合：`dishes`、`orders`、`sharedCarts`、`users`。
4. 右键部署云函数，选择“上传并部署：云端安装依赖”：
   - `cloudfunctions/login`
   - `cloudfunctions/recommendFood`
   - `cloudfunctions/sharedCart`
   - `cloudfunctions/manageDish`
5. 将 [docs/dishes.import.json](docs/dishes.import.json) 导入 `dishes` 集合，或直接在小程序“我的 -> 菜单管理”里添加菜品。
6. 点击微信开发者工具顶部“编译”预览。

## 体验版使用

正式发布前，两个人使用体验版即可：

1. 微信开发者工具点击“上传”。
2. 打开小程序后台。
3. 进入“管理 -> 版本管理”。
4. 找到上传的版本，设为体验版。
5. 在“成员管理 -> 体验成员”添加另一方微信。
6. 扫体验版二维码使用。

## 数据流

首页读取 `dishes` 展示菜品。点击加菜后先本地即时反馈，再调用 `sharedCart` 云函数同步 `sharedCarts/current`，两个人看到同一份清单。清单页点击“做好了，记录”后，将菜品快照、总价、心情、成品照片和 `type: "共享点菜"` 写入 `orders`，并清空共享清单。订单页和统计页从 `orders` 读取数据并在前端聚合展示。

菜单管理页通过 `manageDish` 云函数管理 `dishes`，图片上传到云存储，菜品记录保存图片 fileID。

## UI 设计

- 整体采用暖色背景、白色卡片、柔和阴影和圆角。
- 首页是左侧分类 + 右侧单列菜品，更接近真实点菜体验。
- 主操作按钮使用珊瑚红到粉红渐变。
- 加菜有 `+1` 飘动反馈。
- 共享清单弱化交易结算感，强调“待做饭清单”。
- 记录页使用 timeline，统计页使用数据看板。

## 注意

- 不包含支付系统。
- 不需要自建服务器。
- 不接入第三方服务。
- 当前体验版不做访问拦截，体验成员都可以进入。
- 如果修改了云函数代码，必须重新上传部署对应云函数后手机端才会生效。
