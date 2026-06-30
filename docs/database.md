# 云数据库初始化

## 集合

创建 4 个集合：

- `dishes`：菜品库
- `orders`：吃饭记录
- `sharedCarts`：两个人共同可见的待做饭清单
- `users`：可选资料表，用于显示昵称和身份，不再用于访问拦截

## 权限建议

为了让体验版能稳定使用，建议把写操作尽量放到云函数里：

- `dishes`：由 `manageDish` 云函数查询、新增、编辑、删除。
- `sharedCarts`：由 `sharedCart` 云函数读写。
- `orders`：当前由小程序端写入和读取，用于记录与统计。
- `users`：可选，不配置也能进入小程序。

开发阶段如果遇到数据库权限报错，可以先使用云开发控制台的默认安全规则调通；后续正式发布前再收紧权限。

## users 可选示例

如果想让“我的”页面显示昵称和身份，可以在 `users` 集合添加记录：

```json
{
  "openid": "replace-with-real-openid",
  "name": "阿树",
  "role": "boyfriend"
}
```

`role` 可选：

```text
boyfriend / girlfriend
```

不添加 `users` 记录时，小程序会显示“体验用户”。

## dishes 示例

可以将 [dishes.import.json](./dishes.import.json) 导入 `dishes` 集合。该文件是 JSON Lines 格式，也就是每行一条 JSON 记录。

字段结构：

```json
{
  "name": "番茄牛腩饭",
  "price": 36,
  "description": "番茄味浓一点，牛腩炖软，适合做一顿热乎的主食。",
  "tags": ["下饭", "热乎", "番茄味"],
  "difficulty": "普通",
  "cookTime": "40分钟",
  "image": "/assets/dishes/beef-rice.png",
  "category": "主食",
  "popularityScore": 96
}
```

菜品分类：

```text
热菜 / 凉菜 / 主食 / 汤粥 / 小吃 / 甜品饮品
```

## sharedCarts 结构

`sharedCart` 云函数会维护固定文档：

```text
sharedCarts/current
```

结构示例：

```json
{
  "items": [
    {
      "_id": "dish-id",
      "name": "番茄牛腩饭",
      "price": 36,
      "description": "番茄味浓一点，牛腩炖软，适合做一顿热乎的主食。",
      "tags": ["下饭", "热乎", "番茄味"],
      "difficulty": "普通",
      "cookTime": "40分钟",
      "image": "/assets/dishes/beef-rice.png",
      "category": "主食",
      "count": 1
    }
  ],
  "updatedBy": "体验用户",
  "updatedByOpenid": "user-openid",
  "updateTime": "serverDate"
}
```

## orders 结构

清单页点击“做好了，记录”后写入：

```json
{
  "openid": "user-openid",
  "items": [
    {
      "dishId": "dish-id",
      "name": "番茄牛腩饭",
      "price": 36,
      "description": "番茄味浓一点，牛腩炖软，适合做一顿热乎的主食。",
      "tags": ["下饭", "热乎", "番茄味"],
      "difficulty": "普通",
      "cookTime": "40分钟",
      "addedByName": "体验用户",
      "image": "/assets/dishes/beef-rice.png",
      "category": "主食",
      "count": 1
    }
  ],
  "total": 36,
  "createTime": "serverDate",
  "mood": "开心",
  "mealImage": "cloud://xxx/meals/xxx.jpg",
  "type": "共享点菜"
}
```
