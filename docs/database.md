# 云数据库初始化

## 集合

创建 4 个集合：

- `users`：情侣白名单
- `dishes`：菜品库
- `orders`：订单记录
- `sharedCarts`：两个人共同可见的待做饭清单

## 权限建议

开发阶段可以使用：

- `users`：仅创建者及管理员可读写，或自定义安全规则限制读取
- `dishes`：所有用户可读，仅管理员可写
- `orders`：仅创建者可读写
- `sharedCarts`：仅创建者及管理员可读写；小程序通过 `sharedCart` 云函数读写

两个人共用统计时，建议把 `orders` 设置为“仅白名单用户可读写”的自定义安全规则，或在云函数中统一读写。当前项目为了直连可运行，页面端直接读取 `orders`。

## users 示例

将 [users.example.json](./users.example.json) 中的 openid 替换成两个人真实 openid 后导入 `users` 集合。

```json
{
  "openid": "replace-with-real-openid",
  "name": "阿树",
  "role": "boyfriend"
}
```

## dishes 示例

将 [dishes.seed.jsonl](./dishes.seed.jsonl) 导入 `dishes` 集合。云开发控制台导入时通常需要 JSON Lines 格式，也就是每行一条 JSON 记录。

字段结构：

```json
{
  "name": "番茄牛腩饭",
  "price": 36,
  "image": "/assets/dishes/beef-rice.png",
  "category": "午餐",
  "popularityScore": 96
}
```

## orders 结构

订单由购物车页面提交时自动写入：

```json
{
  "openid": "user-openid",
  "items": [
    {
      "dishId": "dish-id",
      "name": "番茄牛腩饭",
      "price": 36,
      "image": "/assets/dishes/beef-rice.png",
      "category": "午餐",
      "count": 1
    }
  ],
  "total": 36,
  "createTime": "serverDate",
  "mood": "开心",
  "type": "共享点菜"
}
```
