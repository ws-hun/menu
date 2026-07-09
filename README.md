<div align="center">
  <img src="miniprogram/assets/hero/hero-food.png" width="520" alt="两个人的饭点">

  <h1>两个人的饭点</h1>

  <p>
    <strong>情侣专属的共享点菜与做饭记录微信小程序</strong>
  </p>
  <p>
    <em>A cozy shared menu and cooking log for two.</em>
  </p>

  <p>
    <img alt="WeChat Mini Program" src="https://img.shields.io/badge/WeChat-Mini%20Program-07C160?style=flat-square&logo=wechat&logoColor=white">
    <img alt="CloudBase" src="https://img.shields.io/badge/CloudBase-Ready-1677FF?style=flat-square">
    <img alt="Native" src="https://img.shields.io/badge/Native-Mini%20Program-FF6F61?style=flat-square">
    <img alt="No Server" src="https://img.shields.io/badge/Server-Not%20Required-32B768?style=flat-square">
    <img alt="License" src="https://img.shields.io/badge/License-Personal-6B5B95?style=flat-square">
  </p>

  <p>
    <a href="#-预览">预览</a> ·
    <a href="#-功能亮点">功能亮点</a> ·
    <a href="#-技术架构">技术架构</a> ·
    <a href="#-本地导入与运行">本地运行</a> ·
    <a href="docs/database.md">数据库文档</a>
  </p>
</div>

---

## ⚡ Overview

**两个人的饭点** 是一个基于微信小程序原生开发和微信云开发 CloudBase 的情侣菜单工具。一方点菜，另一方看到共享做饭清单；做好后记录这顿饭，慢慢沉淀两个人一起吃过的生活数据。

它不需要自建服务器，也不依赖第三方服务，适合直接用微信开发者工具导入、部署云函数、配置体验版后给两个人使用。

## ✨ 预览

<table>
  <tr>
    <td align="center"><strong>菜单首页</strong></td>
    <td align="center"><strong>菜品详情</strong></td>
    <td align="center"><strong>待做饭清单</strong></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/home.png" width="260" alt="菜单首页"></td>
    <td><img src="docs/screenshots/detail.png" width="260" alt="菜品详情"></td>
    <td><img src="docs/screenshots/cart.png" width="260" alt="待做饭清单"></td>
  </tr>
  <tr>
    <td align="center"><strong>吃饭记录</strong></td>
    <td align="center"><strong>数据看板</strong></td>
    <td align="center"><strong>菜单管理</strong></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/order.png" width="260" alt="吃饭记录"></td>
    <td><img src="docs/screenshots/stats.png" width="260" alt="数据看板"></td>
    <td><img src="docs/screenshots/admin.jpg" width="260" alt="菜单管理"></td>
  </tr>
</table>

## 🚀 功能亮点

| 模块 | 能力 |
| --- | --- |
| 共享清单 | 两个人看到同一份待做饭清单，适合“她点菜，我做饭”的真实场景。 |
| 菜品详情 | 展示大图、说明、口味标签、做法难度、预计耗时和价格信息。 |
| 菜单管理 | 可在小程序内新增、编辑、删除菜品，支持图片裁剪和上传。 |
| 即时反馈 | 点击加菜后先本地更新，再后台同步云端，减少等待感。 |
| 点菜身份 | 清单中显示每道菜是谁加的，两个人的选择一目了然。 |
| 饭后记录 | 做好饭后上传成品图，沉淀每顿饭的照片、心情和总价。 |
| 数据看板 | 统计总餐数、平均消费、Top 3 菜、本月统计和近 7 天趋势。 |
| 智能推荐 | 结合热度和历史记录，降低最近吃过的菜权重，提高久未吃菜品的出现机会。 |

## 🧱 技术架构

```text
微信小程序原生页面
        │
        ├── 菜单浏览 / 共享清单 / 吃饭记录 / 数据看板 / 菜单管理
        │
        ▼
微信云开发 CloudBase
        │
        ├── 云数据库：dishes / orders / sharedCarts / users
        ├── 云函数：login / recommendFood / sharedCart / manageDish
        └── 云存储：菜品图、成品图
```

### 技术栈

- 微信小程序原生开发
- 微信云开发 CloudBase
- 云数据库
- 云函数
- 云存储
- 自定义 tabBar

## 📁 项目结构

```text
.
├── cloudfunctions
│   ├── login             获取 openid
│   ├── manageDish        管理菜品增删改查
│   ├── recommendFood     智能推荐菜品
│   └── sharedCart        同步共享清单
├── docs
│   ├── database.md       数据库字段说明
│   ├── dishes.import.json
│   ├── dishes.seed.json
│   ├── dishes.seed.jsonl
│   └── screenshots       README 预览截图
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

### 页面结构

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

## 🗄️ 数据集合

需要在云开发控制台创建以下集合：

| 集合 | 用途 |
| --- | --- |
| `dishes` | 菜品库 |
| `orders` | 吃饭记录 |
| `sharedCarts` | 共享待做饭清单 |
| `users` | 可选资料表，用于显示昵称和身份 |

详细字段见 [docs/database.md](docs/database.md)。

### 菜品分类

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

## 🧭 本地导入与运行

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

## 📱 体验版使用

正式发布前，两个人使用体验版即可：

1. 微信开发者工具点击“上传”。
2. 进入小程序后台。
3. 打开 `管理 -> 版本管理`。
4. 找到开发版本，设为体验版。
5. 在 `成员管理 -> 体验成员` 添加另一方微信。
6. 扫体验版二维码使用。

当前体验版不做访问拦截，体验成员都可以进入。

## 🔄 数据流

首页读取 `dishes` 展示菜单。点击加菜后先更新本地清单并展示反馈，再通过 `sharedCart` 云函数同步到 `sharedCarts/current`。

清单页点击“做好了，记录”后，会将菜品快照、总价、心情、成品照片写入 `orders`，随后清空共享清单。

统计页从 `orders` 聚合数据，生成总餐数、平均消费、最常吃菜品、本月统计和近 7 天趋势。

## 📝 注意事项

- 不包含支付系统。
- 不需要自建服务器。
- 不接入第三方服务。
- 修改云函数后，需要重新上传部署对应云函数。
- `project.private.config.json` 是本机配置，已通过 `.gitignore` 排除。

## License

Personal project. 可按需自行扩展和修改。
