# 211-zky 接口文档

**作者**：张凯悦  学号：24001010211  日期：2026-12-08  
**后端**：Express 4 + MySQL 8.4（路径 A），数据库 `xiaohongshu`（root/root@localhost:3306）  
**基础地址**：`http://localhost:5500`  
**统一响应格式**：
```json
{ "zhang_code": 200, "zhang_msg": "success", "zhang_data": { ... } }
```

---

## 一、前台接口（无需登录）

### 1.1 笔记列表
- **路径**：`GET /api/notes`
- **查询参数**：
  | 参数 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | category | string | 否 | 分类筛选，如 `穿搭`、`美食`、`数码`，空为全部 |
  | keyword | string | 否 | 关键词搜索（标题/作者匹配） |
- **请求示例**：`GET /api/notes?category=穿搭&keyword=秋冬`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "total": 10,
    "list": [
      {
        "id": 1,
        "title": "秋冬通勤穿搭分享",
        "cover": "/img/1.png",
        "author": "小红薯6A308235",
        "avatar": "/img/10.png",
        "likes": 1234,
        "category": "穿搭",
        "overlay": "秋冬氛围感穿搭 通勤也能美美的"
      }
    ]
  }
}
```

---

### 1.2 笔记详情
- **路径**：`GET /api/notes/detail`
- **查询参数**：
  | 参数 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | id | number | 是 | 笔记 ID |
- **请求示例**：`GET /api/notes/detail?id=1`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "id": 1,
    "title": "秋冬通勤穿搭分享",
    "content": "正文内容...",
    "cover": "/img/1.png",
    "images": ["/img/1.png", "/img/2.png"],
    "author": "小红薯6A308235",
    "avatar": "/img/10.png",
    "likes": 1234,
    "collects": 567,
    "comments": [
      { "user": "路人甲", "avatar": "", "content": "好看！", "time": "2天前" }
    ],
    "tags": ["穿搭", "秋冬", "通勤"]
  }
}
```

---

### 1.3 关键词搜索
- **路径**：`GET /api/search`
- **查询参数**：
  | 参数 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | kw | string | 是 | 搜索关键词 |
- **请求示例**：`GET /api/search?kw=穿搭`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "total": 5,
    "list": [ { "id": 1, "title": "...", "cover": "...", "category": "穿搭" } ]
  }
}
```

---

### 1.4 RED 购物笔记列表
- **路径**：`GET /api/red/notes`
- **查询参数**：无
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": [
    {
      "id": 101,
      "title": "秋冬氛围感穿搭推荐",
      "cover": "/img/16.png",
      "price": "¥299",
      "overlay": "限时5折 秋冬氛围感穿搭",
      "author": "小红薯"
    }
  ]
}
```

---

### 1.5 直播列表
- **路径**：`GET /api/lives`
- **查询参数**：
  | 参数 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | category | string | 否 | 分类筛选，空为全部 |
- **请求示例**：`GET /api/lives?category=美食`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": [
    {
      "id": 1,
      "title": "直播间专属福利 口红买一送一",
      "cover": "/img/26.png",
      "anchor": "美妆小美",
      "category": "美妆",
      "viewers": 15243,
      "live": true
    }
  ]
}
```

---

### 1.6 通知列表
- **路径**：`GET /api/notifications`
- **查询参数**：
  | 参数 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | group | string | 否 | `comment` / `like` / `follow`，空为全部 |
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "comment": [ { "id": 1, "user": "...", "content": "...", "time": "..." } ],
    "like": [ { "id": 2, "user": "...", "noteTitle": "...", "time": "..." } ],
    "follow": [ { "id": 3, "user": "...", "time": "..." } ]
  }
}
```

---

### 1.7 消息列表
- **路径**：`GET /api/messages`
- **查询参数**：无
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": [
    {
      "id": 1,
      "user": "小美",
      "avatar": "/img/8.png",
      "lastMsg": "好的呀～",
      "time": "10:30",
      "unread": 2,
      "chat": [ { "from": "me", "content": "...", "time": "..." } ]
    }
  ]
}
```

---

### 1.8 用户信息
- **路径**：`GET /api/users`
- **查询参数**：无
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "currentUser": {
      "id": "user_me",
      "userName": "小红薯6A308235",
      "avatar": "/img/10.png",
      "bio": "还没有简介"
    }
  }
}
```

---

### 1.9 登录
- **路径**：`POST /api/login`
- **请求体**：`{ "username": "zhangkaiyue", "password": "123456" }`
- **响应示例（成功）**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "登录成功",
  "zhang_data": {
    "token": "zhang_token_1796662516554",
    "user": { "id": "user_001", "userName": "zhangkaiyue", "avatar": "" }
  }
}
```
- **响应示例（失败）**：
```json
{ "zhang_code": 401, "zhang_msg": "用户名或密码错误", "zhang_data": null }
```

---

### 1.10 注册
- **路径**：`POST /api/register`
- **请求体**：`{ "username": "newuser", "password": "123456" }`
- **响应示例（成功）**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "注册成功",
  "zhang_data": {
    "token": "zhang_token_xxx",
    "user": { "id": "user_xxx", "userName": "newuser", "avatar": "" }
  }
}
```
- **说明**：密码在服务端使用 PBKDF2 + 随机盐加密存储，返回给前端的 user 对象自动剔除 password 字段。

---

### 1.11 AI 对话（点点 AI）
- **路径**：`POST /api/ai/chat`
- **请求体**：
```json
{
  "message": "推荐几套秋冬穿搭",
  "history": [
    { "role": "user", "content": "你好" },
    { "role": "assistant", "content": "嗨！我是点点..." }
  ]
}
```
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| message | string | ✅ | 用户当前输入的消息文本 |
| history | array | ❌ | 历史对话记录（最近 10 条），格式 `[{role, content}]` |
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "reply": "当然可以！秋冬穿搭给你推荐几套...",
    "model": "glm-4-flash"
  }
}
```
- **说明**：
  - 后端自动注入 system prompt（角色：点点，小红书 AI 助手）
  - API Key 仅存在于 server.js，前端无法获取
  - 历史记录自动切片 `slice(-10)`，防止超限

---

## 二、后台管理接口（需 Token）

> 所有后台接口需在请求头携带 `Authorization: Bearer zhang_token_xxx`，未携带或失效返回 `401 未登录`。

### 2.1 笔记管理 — 列表/搜索/分页
- **路径**：`GET /api/admin/notes`
- **查询参数**：
  | 参数 | 类型 | 必填 | 说明 |
  |------|------|------|------|
  | kw | string | 否 | 全局搜索（标题/作者/分类） |
  | category | string | 否 | 分类筛选 |
  | page | number | 否 | 页码，默认 1 |
  | size | number | 否 | 每页数量，默认 10 |
- **Headers**：`Authorization: Bearer zhang_token_xxx`
- **请求示例**：`GET /api/admin/notes?kw=穿搭&page=1&size=5`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "total": 20,
    "page": 1,
    "size": 5,
    "list": [
      { "id": 1, "title": "...", "author": "...", "category": "穿搭", "likes": 1234 }
    ]
  }
}
```

---

### 2.2 笔记管理 — 新增
- **路径**：`POST /api/admin/notes`
- **请求体**：
```json
{
  "title": "新笔记标题",
  "cover": "/img/new.png",
  "author": "作者",
  "category": "穿搭",
  "likes": 0,
  "overlay": "底部浮层文案"
}
```
- **响应**：`{ "zhang_code": 200, "zhang_msg": "新增成功", "zhang_data": null }`

---

### 2.3 笔记管理 — 编辑
- **路径**：`PUT /api/admin/notes/:id`
- **请求体**：
```json
{
  "title": "修改后标题",
  "category": "美食"
}
```
- **响应**：`{ "zhang_code": 200, "zhang_msg": "修改成功", "zhang_data": null }`

---

### 2.4 笔记管理 — 删除
- **路径**：`DELETE /api/admin/notes/:id`
- **响应**：`{ "zhang_code": 200, "zhang_msg": "删除成功", "zhang_data": null }`

---

### 2.5 用户管理 — 列表/搜索/分页
- **路径**：`GET /api/admin/users`
- **查询参数**：`kw`、`page`、`size`（同上）
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "total": 2,
    "page": 1,
    "size": 10,
    "list": [ { "id": "user_001", "userName": "zhangkaiyue", "avatar": "" } ]
  }
}
```

---

### 2.6 用户管理 — 新增
- **路径**：`POST /api/admin/users`
- **请求体**：`{ "username": "newuser", "password": "123456", "avatar": "" }`
- **说明**：密码自动加密存储，默认密码为 123456（若未传）。

---

### 2.7 用户管理 — 编辑/删除
- **路径**：`PUT /api/admin/users/:id` / `DELETE /api/admin/users/:id`
- **请求体（编辑）**：`{ "userName": "newname", "avatar": "/img/1.png" }`

---

### 2.8 分类统计
- **路径**：`GET /api/admin/categories`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": [
    { "category": "穿搭", "count": 4 },
    { "category": "美食", "count": 4 },
    { "category": "数码", "count": 2 }
  ]
}
```

---

### 2.9 仪表盘总览
- **路径**：`GET /api/admin/stat/overview`
- **响应示例**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "totalNotes": 20,
    "totalUsers": 2,
    "totalLikes": 75634,
    "categories": [
      { "category": "穿搭", "count": 4 },
      { "category": "美食", "count": 4 }
    ]
  }
}
```

---

## 三、接口数量统计

| 分类 | 数量 | 接口 |
|------|------|------|
| 前台接口 | 11 | notes、notes/detail、search、red/notes、lives、notifications、messages、users、login、register、ai/chat |
| 后台管理接口 | 9 | admin/notes（CRUD+搜索+分页）、admin/users（CRUD+搜索+分页）、admin/categories、admin/stat/overview |
| **合计** | **20** | |

---

## 四、鉴权说明

| 接口类型 | 鉴权方式 | 失败响应 |
|---------|---------|---------|
| 前台 GET（读） | 无需鉴权 | — |
| 前台 POST（登录/注册） | 无需鉴权 | 401 密码错误 / 400 用户已存在 |
| 后台所有接口 | `Authorization: Bearer zhang_token_xxx` | 401 未登录 |
| AI 对话 | 前端自动登录态 | 转发上游失败返回 502 |