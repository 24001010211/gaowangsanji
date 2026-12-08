# 211-zky 数据库文档（路径 C：本地 JSON Mock）

**作者**：张凯悦  学号：24001010211  日期：2026-12-08  
**存储方式**：本地 JSON 文件（路径 C）  
**目录位置**：项目根目录 `data/` 下共 7 个 JSON 文件  
**后端读写**：Node.js `fs.readFileSync` / `fs.writeFileSync` 统一封装在 server.js

---

## 一、JSON 文件总览

| 文件名 | 说明 | 对应接口 | 实体数 |
|--------|------|---------|--------|
| `notes.json` | 首页笔记列表 | `/api/notes` | 10 条 |
| `red-notes.json` | RED 购物页笔记列表 | `/api/red/notes` | 10 条 |
| `note-detail.json` | 笔记详情 | `/api/notes/detail` | 1 条模板 |
| `lives.json` | 直播列表 | `/api/lives` | 10 条 |
| `users.json` | 用户信息 | `/api/login`、`/api/register`、`/api/admin/users` | 2 个 |
| `notifications.json` | 通知列表 | `/api/notifications` | 多组 |
| `messages.json` | 消息列表 | `/api/messages` | 多组 |

---

## 二、统一响应壳（所有 JSON 均遵循）

```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": { ... }
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| zhang_code | number | 状态码：200 成功 / 400 参数错误 / 401 未登录 / 500 服务异常 |
| zhang_msg | string | 提示信息 |
| zhang_data | any | 业务数据，null 表示无数据 |

---

## 三、各实体 JSON 结构说明

### 3.1 笔记（notes.json）

**顶层结构**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "list": [ Note, Note, ... ],
    "total": 10
  }
}
```

**Note 对象字段**：

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | number | ✅ | 主键，自增 | 1 |
| title | string | ✅ | 笔记标题 | "秋冬通勤穿搭分享" |
| cover | string | ✅ | 封面图片路径 | "/img/yifu.png" |
| author | string | ✅ | 作者昵称 | "Louis" |
| authorAvatar | string | ❌ | 作者头像路径 | "/img/10.png" |
| likes | number | ✅ | 点赞数 | 1234 |
| category | string | ✅ | 分类 | "穿搭"、"美食"、"数码"、"职场"、"情感"、"生活"、"学习"、"健身" |
| tags | array | ❌ | 标签数组 | ["穿搭", "秋冬", "通勤"] |
| overlay | string | ❌ | 图片底部浮层文案 | "秋冬氛围感穿搭" |

**测试数据量**：10 条，覆盖 8 个分类

---

### 3.2 RED 购物笔记（red-notes.json）

**顶层结构同 notes.json**，列表项字段与 notes.json 一致。

| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 主键，从 101 开始（区分首页笔记 id） |
| title | string | 笔记标题 |
| cover | string | 封面图片路径，`/img/16.png` ~ `/img/25.png` |
| overlay | string | ✨ RED 页独有：卡片底部渐变浮层文案 |
| author | string | 作者昵称 |
| likes | number | 点赞数（普遍较高，模拟爆款） |
| category | string | 分类 |
| tags | array | 标签 |

**测试数据量**：10 条

---

### 3.3 笔记详情（note-detail.json）

**顶层结构**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "id": 1,
    "title": "...",
    "content": "...",
    "cover": "...",
    "images": ["...", "..."],
    "author": "...",
    "avatar": "...",
    "likes": 1234,
    "collects": 567,
    "comments": [ Comment ],
    "tags": ["..."]
  }
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | ✅ | 对应笔记主键 |
| content | string | ✅ | 笔记正文（纯文本） |
| images | array | ❌ | 多图笔记的图片数组 |
| collects | number | ✅ | 收藏数 |
| comments | array | ❌ | 评论列表 |

**Comment 对象**：

| 字段 | 类型 | 说明 |
|------|------|------|
| user | string | 评论者昵称 |
| avatar | string | 评论者头像 |
| content | string | 评论内容 |
| time | string | 相对时间，如 "2天前" |

---

### 3.4 直播（lives.json）

**顶层结构**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "list": [ Live, Live, ... ],
    "total": 10
  }
}
```

**Live 对象字段**：

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | number | ✅ | 主键 | 1 |
| title | string | ✅ | 直播间标题 | "好物推荐法则完整总结" |
| cover | string | ✅ | 封面图，`/img/26.png` ~ `/img/35.png` | "/img/26.png" |
| author | string | ✅ | 主播昵称 | "化学老张" |
| authorAvatar | string | ❌ | 主播头像 | "" |
| viewers | number | ✅ | 实时观看人数 | 1823 |
| category | string | ✅ | 直播分类 | "知识"、"兴趣手工"、"生活分享" |
| isLive | boolean | ✅ | 是否正在直播（角标显示） | true |
| tags | array | ❌ | 标签 | [] |

**测试数据量**：10 条，全为直播中状态

---

### 3.5 用户（users.json）

**顶层结构**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "currentUser": { /* 当前登录用户 */ },
    "allUsers": [ User, User ]
  }
}
```

**User 对象字段**：

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | string | ✅ | 主键，`user_` + 时间戳 | "user_001" |
| userName | string | ✅ | 用户名（唯一，登录凭证） | "zhangkaiyue" |
| avatar | string | ❌ | 头像路径 | "" |
| password | string | ✅ | 🔒 **PBKDF2 加密存储**，格式 `salt$hash` | "15C14VpzfQ...==$ymoppPJ..." |

**密码加密说明**：
- 算法：PBKDF2-HMAC-SHA256，迭代 100,000 次
- 盐值：每条用户独立 16 字节随机盐（base64 编码）
- 存储格式：`salt$hash`（两段 base64 用 `$` 分隔）
- 前端永远拿不到 password 字段（登录/注册成功返回的 user 对象自动剔除）

**测试数据量**：2 个用户（1 个模拟登录用户 + 1 个管理员账号）

| 用户名 | 密码 | 用途 |
|--------|------|------|
| zhangkaiyue | 123456 | 默认登录账号 / 后台管理员 |

---

### 3.6 通知（notifications.json）

**顶层结构**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": {
    "comment":    [ Notification ],    // 评论/@
    "like":       [ Notification ],    // 赞/收藏
    "follow":     [ Notification ]      // 关注
  }
}
```

**Notification 对象**：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 主键 |
| user | string | 触发通知的用户昵称 |
| userAvatar | string | 触发者头像 |
| content | string | 通知内容（评论文本 / 操作描述） |
| noteTitle | string | 关联笔记标题（赞/收藏时有） |
| time | string | 相对时间 |

---

### 3.7 消息（messages.json）

**顶层结构**：
```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": [ Session, Session, ... ]
}
```

**Session 对象**：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | number | 主键 |
| user | string | 会话对方昵称 |
| avatar | string | 对方头像 |
| lastMsg | string | 最新一条消息 |
| time | string | 最新消息时间 |
| unread | number | 未读数 |
| chat | array | 完整聊天记录 Chat[] |

**Chat 对象**：

| 字段 | 类型 | 说明 |
|------|------|------|
| from | string | `"me"` 或对方昵称 |
| content | string | 消息文本 |
| time | string | 发送时间 |

---

## 四、实体关系图（ER 简化版）

```
┌─────────────┐         ┌──────────────┐         ┌───────────────┐
│    User     │         │    Note      │         │    Live       │
├─────────────┤         ├──────────────┤         ├───────────────┤
│ id (PK)     │    ┌───▶│ id (PK)      │    ┌───▶│ id (PK)       │
│ userName    │    │    │ title        │    │    │ title         │
│ password*   │    │    │ cover        │    │    │ cover         │
│ avatar      │    │    │ author (FK─┼────┘    │ author (FK)   │
└─────────────┘    │    │ category     │         │ viewers       │
       ▲           │    └──────┬───────┘         └───────────────┘
       │           │           │
       │           │           ▼
       │           │    ┌──────────────┐
       │           │    │  NoteDetail  │
       │           │    ├──────────────┤
       └───────────┴────│ noteId (FK)  │
                        │ content      │
                        │ comments[]   │
                        └──────────────┘

            * password 字段已加密存储（PBKDF2 + 随机盐）
```

---

## 五、分类字典

所有笔记/直播的 category 字段从以下枚举中取值：

| 分类 | 说明 |
|------|------|
| 穿搭 | 服饰搭配、OOTD |
| 美食 | 探店、食谱、美食分享 |
| 数码 | 手机、电脑、智能设备 |
| 职场 | 职业规划、面试技巧 |
| 情感 | 头像、恋爱、人际关系 |
| 生活 | 日常、家居、好物推荐 |
| 学习 | 考研、读书、效率方法 |
| 健身 | 打卡、自律、运动 |

---

## 六、后端读写流程

```
前端 fetch('/api/notes')
    │
    ▼
server.js (HTTP handler)
    │
    ├── readJSON('notes.json')  ──→  fs.readFileSync('data/notes.json')
    │                                    │
    │                                    ▼
    │                               JSON.parse → { zhang_code, zhang_msg, zhang_data }
    │
    ├── 过滤/分页/搜索（JS 逻辑处理）
    │
    └── sendJSON(res, 200, 'success', result)
                                        │
                                        ▼
                                   res.end(JSON.stringify({...}))
                                        │
                                        ▼
                                   前端 JSON.parse → 渲染页面
```

**写入流程（登录注册/后台管理）**：
```
前端 POST/PUT/DELETE → server.js 解析 body → readJSON → 修改对象 → writeFileSync → 返回成功
```

---

## 七、测试数据统计

| JSON 文件 | 数据条目 | 覆盖分类 | 备注 |
|-----------|---------|---------|------|
| notes.json | 10 | 穿搭/职场/数码/情感/美食/生活/学习 | 首页推荐 |
| red-notes.json | 10 | 生活/数码/职场/美食/情感/学习/穿搭/健身 | RED 购物页，普遍高赞 |
| lives.json | 10 | 知识/兴趣手工/生活分享/科技财经/摄影颜值 | 全部直播中状态 |
| users.json | 2 | — | 1 模拟用户 + 1 管理员 |
| notifications.json | 多组 | comment / like / follow | 三类通知 |
| messages.json | 多组 | — | 多会话多消息 |
| note-detail.json | 1 | — | 详情模板 |