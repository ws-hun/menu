# 两个人的饭点

一个情侣专属的微信小程序：一方点菜，另一方看到共享做饭清单；做好后记录这顿饭，慢慢沉淀两个人一起吃过的生活数据。

项目使用微信小程序原生开发 + 微信云开发 CloudBase，不需要自建服务器。

## 预览

> 截图预留：把真实截图放到 `docs/screenshots/` 后，替换下面图片即可。

| 菜单首页 | 菜品详情 | 待做饭清单 |
| --- | --- | --- |
| ![菜单首页](docs/screenshots/home.png) | ![菜品详情](docs/screenshots/detail.png) | ![待做饭清单](docs/screenshots/cart.png) |

| 吃饭记录 | 数据看板 | 菜单管理 |
| --- | --- | --- |
| ![吃饭记录](docs/screenshots/orders.png) | ![数据看板](docs/screenshots/stats.png) | ![菜单管理](docs/screenshots/admin.png) |

## 功能亮点

- **共享做饭清单**：两个人看到同一份清单，适合“她点菜，我做饭”的场景。
- **菜品详情**：展示大图、说明、口味标签、做法难度、预计耗时。
- **菜单管理**：可在小程序内新增、编辑、删除菜品，支持图片裁剪和上传。
- **即时加菜反馈**：点击加菜先本地反馈，再后台同步云端，减少等待感。
- **谁点的**：清单中显示每道菜是谁加的。
- **完成记录照片**：做好饭后可以上传成品图，记录页展开查看。
- **情侣数据看板**：统计总餐数、平均消费、Top 3 菜、本月统计和近 7 天趋势。
- **智能推荐**：结合热度和历史记录，降低最近吃过的菜权重，提高久未吃菜品的出现机会。

## 技术栈

- 微信小程序原生开发
- 微信云开发 CloudBase
- 云数据库
- 云函数
- 云存储
- 自定义 tabBar

## 页面结构

```text
miniprogram/pages
├── index        菜单首页
├── dishDetail   菜品详情
├── cart         待做饭清单
├── order        吃饭记录
├── stats        数据看板
├── me           个人中心
├── dishAdmin    菜单管理
└── forbidden    登录信息页
```

## 云函数

```text
cloudfunctions
├── login          获取 openid
├── recommendFood  智能推荐菜品
├── sharedCart     同步共享清单
└── manageDish     管理菜品增删改查
```

## 数据集合

需要创建以下云数据库集合：

```text
dishes       菜品库
orders       吃饭记录
sharedCarts  共享待做饭清单
users        可选资料表，用于显示昵称和身份
```

详细字段见 [docs/database.md](docs/database.md)。

## 菜品分类

```text
热菜 / 凉菜 / 主食 / 汤粥 / 小吃 / 甜品饮品
```

旧分类兼容：

```text
早餐 -> 主食
午餐 -> 主食
晚餐 -> 热菜
夜宵 -> 小吃
```

## 本地导入与运行

1. 使用微信开发者工具导入本项目。
2. 确认 `miniprogram/app.js` 中的 `globalData.envId` 为你的云开发环境 ID。
3. 在云开发控制台创建集合：`dishes`、`orders`、`sharedCarts`、`users`。
4. 右键云函数目录，选择“上传并部署：云端安装依赖”：
   - `cloudfunctions/login`
   - `cloudfunctions/recommendFood`
   - `cloudfunctions/sharedCart`
   - `cloudfunctions/manageDish`
5. 导入初始菜品数据：
   - 推荐导入 [docs/dishes.import.json](docs/dishes.import.json)
   - 也可以在小程序 `我的 -> 菜单管理` 中手动添加
6. 点击微信开发者工具顶部“编译”。

## 体验版使用

正式发布前，两个人使用体验版即可：

1. 微信开发者工具点击“上传”。
2. 进入小程序后台。
3. 打开 `管理 -> 版本管理`。
4. 找到开发版本，设为体验版。
5. 在 `成员管理 -> 体验成员` 添加另一方微信。
6. 扫体验版二维码使用。

当前体验版不做访问拦截，体验成员都可以进入。

## 数据流

首页读取 `dishes` 展示菜单。点击加菜后先更新本地清单并展示反馈，再通过 `sharedCart` 云函数同步到 `sharedCarts/current`。

清单页点击“做好了，记录”后，会将菜品快照、总价、心情、成品照片写入 `orders`，随后清空共享清单。

统计页从 `orders` 聚合数据，生成总餐数、平均消费、最常吃菜品、本月统计和近 7 天趋势。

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
│   └── screenshots
├── miniprogram
│   ├── app.js
│   ├── app.json
│   ├── app.wxss
│   ├── assets
│   ├── custom-tab-bar
│   ├── pages
│   └── utils
└── project.config.json
```

## 注意事项

- 不包含支付系统。
- 不需要自建服务器。
- 不接入第三方服务。
- 修改云函数后，需要重新上传部署对应云函数。
- `project.private.config.json` 是本机配置，已通过 `.gitignore` 排除。

## License

Personal project. 可按需自行扩展和修改。
