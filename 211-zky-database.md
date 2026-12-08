# 211-zky 数据库文档（路径 A：MySQL 8.4）

**作者**：张凯悦  学号：24001010211  日期：2026-12-08  
**存储方式**：MySQL 8.4 Community Server（InnoDB 引擎）  
**数据库名**：`xiaohongshu`  
**连接参数**：`root / root @ localhost:3306`  
**后端驱动**：`mysql2/promise`（Node.js 异步连接池）  
**初始化脚本**：项目根目录 `migrate.js`（一键建表 + 数据迁移）

---

## 一、数据库总览

### 1.1 连接信息

| 参数 | 值 |
|------|-----|
| host | localhost |
| port | 3306 |
| user | root |
| password | root |
| database | xiaohongshu |
| charset | utf8mb4（支持 emoji） |
| collation | utf8mb4_unicode_ci |
| 引擎 | InnoDB |
| 连接池大小 | 10 |

### 1.2 表清单

| 表名 | 说明 | 对应接口 | 记录数 |
|------|------|---------|--------|
| `users` | 用户表（密码 PBKDF2 加密） | `/api/login`、`/api/register`、后台用户 CRUD | 1 |
| `notes` | 首页笔记表 | `/api/notes`、`/api/search`、后台笔记 CRUD | 10 |
| `red_notes` | RED 购物笔记表 | `/api/red/notes`、后台笔记 CRUD | 10 |
| `lives` | 直播列表 | `/api/lives` | 10 |
| `notifications` | 通知列表（comment/like/follow） | `/api/notifications` | 7 |
| `messages` | 消息会话列表 | `/api/messages` | 3 |
| `note_details` | 笔记详情（长文本） | `/api/notes/detail` | 10 |

### 1.3 ER 关系图

```
┌─────────────┐     ┌─────────────┐
│   notes     │     │  red_notes  │
│─────────────│     │─────────────│
│ id (PK)     │     │ id (PK)     │
│ title       │     │ title       │
│ author ─────┼────►│ author ─────┼──► users.userName
│ category    │     │ category    │
│ ...         │     │ ...         │
└──────┬──────┘     └──────┬──────┘
       │                   │
       │ id = note_details.id
       ▼                   │
┌─────────────┐            │
│ note_details │            │
│─────────────│            │
│ id (PK,FK)  │            │
│ content     │            │
│ views       │            │
│ collects    │            │
└─────────────┘            │
                           │
┌─────────────┐     ┌──────┴──────┐
│   lives     │     │notifications│
│─────────────│     │─────────────│
│ id (PK)     │     │ id (PK)     │
│ author ─────┼────►│ userName    │──► users.userName
│ viewers     │     │ groupName   │
│ category    │     │ ...         │
└─────────────┘     └─────────────┘

┌─────────────┐     ┌─────────────┐
│   users     │     │  messages   │
│─────────────│     │─────────────│
│ id (PK)     │     │ id (PK)     │
│ userName    │◄────│ userName    │
│ password    │     │ lastMessage │
│ avatar      │     │ active      │
│ ...         │     │ ...         │
└─────────────┘     └─────────────┘
```

> 说明：笔记表的 `author` 和通知/消息表的 `userName` 字段是**冗余存储**（非外键），简化查询，符合小红书场景（作者名很少变）。

---

## 二、建表 SQL（完整）

```sql
CREATE DATABASE IF NOT EXISTS `xiaohongshu` DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `xiaohongshu`;

-- ===== 用户表 =====
CREATE TABLE users (
  id VARCHAR(32) PRIMARY KEY COMMENT 'user_时间戳',
  userName VARCHAR(64) NOT NULL UNIQUE COMMENT '登录用户名',
  avatar VARCHAR(255) DEFAULT '' COMMENT '头像路径',
  password VARCHAR(512) NOT NULL COMMENT 'PBKDF2加密: salt$hash',
  bio VARCHAR(255) DEFAULT '' COMMENT '个人简介',
  follows INT DEFAULT 0 COMMENT '关注数',
  fans INT DEFAULT 0 COMMENT '粉丝数',
  likesCollects INT DEFAULT 0 COMMENT '获赞与收藏'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ===== 首页笔记表 =====
CREATE TABLE notes (
  id INT PRIMARY KEY COMMENT '笔记ID (1-10)',
  title VARCHAR(255) NOT NULL COMMENT '标题',
  cover VARCHAR(255) NOT NULL COMMENT '封面图路径',
  author VARCHAR(64) NOT NULL COMMENT '作者名',
  authorAvatar VARCHAR(255) DEFAULT '' COMMENT '作者头像',
  likes INT DEFAULT 0 COMMENT '点赞数',
  category VARCHAR(32) NOT NULL COMMENT '分类(穿搭/美食/知识...)',
  tags JSON COMMENT '标签数组 ["秋冬穿搭","OOTD"]',
  overlay VARCHAR(255) DEFAULT '' COMMENT '图片底部渐变浮层文字'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='首页笔记';

-- ===== RED 购物笔记表 =====
CREATE TABLE red_notes (
  id INT PRIMARY KEY COMMENT '笔记ID (101-110，与首页区分)',
  title VARCHAR(255) NOT NULL,
  cover VARCHAR(255) NOT NULL,
  author VARCHAR(64) NOT NULL,
  authorAvatar VARCHAR(255) DEFAULT '',
  likes INT DEFAULT 0,
  category VARCHAR(32) NOT NULL,
  tags JSON,
  overlay VARCHAR(255) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='RED购物笔记';

-- ===== 直播表 =====
CREATE TABLE lives (
  id INT PRIMARY KEY COMMENT '直播ID',
  title VARCHAR(255) NOT NULL COMMENT '直播标题',
  cover VARCHAR(255) NOT NULL COMMENT '封面',
  author VARCHAR(64) NOT NULL COMMENT '主播名',
  authorAvatar VARCHAR(255) DEFAULT '',
  viewers INT DEFAULT 0 COMMENT '观看人数',
  category VARCHAR(32) NOT NULL COMMENT '分类',
  isLive TINYINT(1) DEFAULT 1 COMMENT '是否直播中 1/0',
  tags JSON
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播列表';

-- ===== 通知表 =====
CREATE TABLE notifications (
  id INT PRIMARY KEY,
  groupName VARCHAR(32) NOT NULL COMMENT '分组: comments/likes/follow',
  userName VARCHAR(64) NOT NULL COMMENT '触发用户',
  userAvatar VARCHAR(255) DEFAULT '',
  action VARCHAR(128) DEFAULT '' COMMENT '动作描述',
  content TEXT COMMENT '评论/内容',
  thumb VARCHAR(255) DEFAULT '' COMMENT '笔记缩略图',
  time VARCHAR(32) DEFAULT '' COMMENT '时间描述(刚刚/1小时前)'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='通知';

-- ===== 消息表 =====
CREATE TABLE messages (
  id INT PRIMARY KEY,
  userName VARCHAR(64) NOT NULL COMMENT '会话对象',
  userAvatar VARCHAR(255) DEFAULT '',
  lastMessage TEXT COMMENT '最后一条消息内容',
  time VARCHAR(32) DEFAULT '',
  active TINYINT(1) DEFAULT 0 COMMENT '是否激活会话'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消息会话';

-- ===== 笔记详情表 =====
CREATE TABLE note_details (
  id INT PRIMARY KEY COMMENT '对应 notes/red_notes 的 id',
  content TEXT COMMENT '笔记正文(长文本)',
  createdAt VARCHAR(32) DEFAULT '' COMMENT '创建时间',
  views INT DEFAULT 0 COMMENT '浏览量',
  collects INT DEFAULT 0 COMMENT '收藏数'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='笔记详情';
```

---

## 三、各表字段详解

### 3.1 users（用户表）

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | VARCHAR(32) | ✅ | 主键，格式 `user_` + 时间戳 | `user_001` |
| userName | VARCHAR(64) | ✅ | 登录用户名，UNIQUE | `zhangkaiyue` |
| avatar | VARCHAR(255) | ❌ | 头像路径 | `/img/10.png` |
| password | VARCHAR(512) | ✅ | **PBKDF2 加密后**：`盐$哈希值` | `15C14VpzfQ==$ymoppP...` |
| bio | VARCHAR(255) | ❌ | 个人简介 | `还没有简介` |
| follows | INT | ❌ | 关注数，默认 0 | `0` |
| fans | INT | ❌ | 粉丝数，默认 0 | `0` |
| likesCollects | INT | ❌ | 获赞与收藏，默认 0 | `0` |

### 3.2 notes / red_notes（笔记表）

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | INT | ✅ | 主键 | 首页 1-10，RED 101-110 |
| title | VARCHAR(255) | ✅ | 笔记标题 | `秋冬男女生怎么穿？` |
| cover | VARCHAR(255) | ✅ | 封面图路径 | `/img/yifu.png` |
| author | VARCHAR(64) | ✅ | 作者名 | `Louis` |
| authorAvatar | VARCHAR(255) | ❌ | 作者头像 | `""` |
| likes | INT | ❌ | 点赞数，默认 0 | `2` |
| category | VARCHAR(32) | ✅ | 分类 | `穿搭` |
| tags | JSON | ❌ | 标签数组 | `["秋冬穿搭","OOTD"]` |
| overlay | VARCHAR(255) | ❌ | 图片底部浮层文字 | `萌宠潮装分享🐱` |

### 3.3 lives（直播表）

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | INT | ✅ | 主键 | `1` |
| title | VARCHAR(255) | ✅ | 直播标题 | `哲学老教师直播讲解` |
| cover | VARCHAR(255) | ✅ | 封面 | `/img/26.png` |
| author | VARCHAR(64) | ✅ | 主播名 | `哲学老张` |
| viewers | INT | ❌ | 观看人数，默认 0 | `1823` |
| category | VARCHAR(32) | ✅ | 分类 | `知识` |
| isLive | TINYINT(1) | ❌ | 直播状态，1=直播中 0=结束 | `1` |
| tags | JSON | ❌ | 标签数组 | `[]` |

### 3.4 notifications（通知表）

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | INT | ✅ | 主键 | `1` |
| groupName | VARCHAR(32) | ✅ | 分组：comments/likes/follow | `comments` |
| userName | VARCHAR(64) | ✅ | 触发者用户名 | `抓一只小蓝` |
| userAvatar | VARCHAR(255) | ❌ | 触发者头像 | `/img/10.png` |
| action | VARCHAR(128) | ❌ | 动作描述 | `评论了你的笔记` |
| content | TEXT | ❌ | 评论/内容正文 | `这件衣服太好看了！` |
| thumb | VARCHAR(255) | ❌ | 关联笔记缩略图 | `/img/yifu.png` |
| time | VARCHAR(32) | ❌ | 相对时间描述 | `刚刚`、`1小时前` |

### 3.5 messages（消息表）

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | INT | ✅ | 主键 | `1` |
| userName | VARCHAR(64) | ✅ | 会话对象名 | `抓一只小蓝` |
| userAvatar | VARCHAR(255) | ❌ | 会话对象头像 | `/img/10.png` |
| lastMessage | TEXT | ❌ | 最后一条消息 | `这件衣服有链接吗？` |
| time | VARCHAR(32) | ❌ | 时间描述 | `14:20`、`昨天` |
| active | TINYINT(1) | ❌ | 是否激活，1=是 0=否 | `1` |

### 3.6 note_details（笔记详情表）

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| id | INT | ✅ | 主键，关联 notes/red_notes.id | `1` |
| content | TEXT | ❌ | 笔记正文（长文本） | `秋冬季节来临...` |
| createdAt | VARCHAR(32) | ❌ | 创建时间 | `2026-11-25 10:30` |
| views | INT | ❌ | 浏览量，默认 0 | `1523` |
| collects | INT | ❌ | 收藏数，默认 0 | `45` |

---

## 四、密码加密格式

### 4.1 加密算法

- **算法**：PBKDF2-HMAC-SHA256
- **迭代次数**：100,000 次
- **盐长度**：每条用户独立 16 字节随机盐
- **输出长度**：64 字节
- **编码**：salt 和 hash 均用 base64 编码

### 4.2 存储格式

```
salt_base64$hash_base64
```

| 组成部分 | 长度 | 说明 |
|---------|------|------|
| 前半段（$ 之前） | base64 约 24 字符 | 16 字节随机盐 |
| $ 分隔符 | 1 字符 | 区分盐和哈希 |
| 后半段（$ 之后） | base64 约 88 字符 | 64 字节哈希 |

### 4.3 示例

```
15C14VpzfQmvLQkdarqW5w==$ymoppPJPALPkkbWOKg7pCs0E+IDK3OCkvJ6VZJWd1Q1ZoQELGaKk2orw9wXSJH/BZ8RNn9MfTMCiljBbE2vCxg==
│◄──────── salt (24 chars) ───────►│ │◄──────────── hash (88 chars) ──────────────────────────────►│
```

### 4.4 后端实现（server.js）

```javascript
// 加密
function zkyHashPassword(pwd) {
  const salt = crypto.randomBytes(16).toString('base64');
  const hash = crypto.pbkdf2Sync(pwd, salt, 100000, 64, 'sha256').toString('base64');
  return salt + '$' + hash;
}

// 验证（timingSafeEqual 防时序攻击）
function zkyVerifyPassword(pwd, stored) {
  if (!stored || stored.indexOf('$') === -1) return false;
  const [salt, hash] = stored.split('$');
  const input = crypto.pbkdf2Sync(pwd, salt, 100000, 64, 'sha256').toString('base64');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(input));
}
```

---

## 五、统一响应格式

所有 20 个 API 接口返回一致的 JSON 结构：

```json
{
  "zhang_code": 200,
  "zhang_msg": "success",
  "zhang_data": { ... }
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| zhang_code | number | 状态码：200 成功 / 400 参数错误 / 401 未登录 / 404 不存在 / 500 服务异常 |
| zhang_msg | string | 提示信息 |
| zhang_data | any | 业务数据，null 表示无数据 |

---

## 六、后端读写流程

### 6.1 读取示例（GET /api/notes）

```
server.js
  │
  └─► pool.query('SELECT * FROM notes')
        │
        └─► mysql2 返回 [rows, fields]
              │
              └─► parseTags() 将 JSON 字符串解析为数组
                    │
                    └─► zkyOk(res, { list: rows, total: rows.length })
```

### 6.2 写入示例（POST /api/admin/notes）

```
前端 fetch('/api/admin/notes', { method: 'POST', body: {...} })
  │
  └─► Express 路由 → zkyAuth 中间件校验 token
        │
        └─► pool.query('INSERT INTO notes (...) VALUES (...)')
              │
              └─► zkyOk(res, null, '新增成功')
```

### 6.3 数据迁移（migrate.js）

```
data/*.json（7 个文件）
  │
  └─► JSON.parse() 读取
        │
        └─► pool.query('CREATE TABLE') × 7
        │
        └─► pool.query('INSERT INTO ...') × N（批量）
```

---

## 七、测试数据统计

| 表名 | 记录数 | 说明 |
|------|--------|------|
| users | 1 | 测试账号：zhangkaiyue / 123456 |
| notes | 10 | 首页笔记（穿搭/美食/知识/头像/美食/便当...） |
| red_notes | 10 | RED 购物笔记（萌宠/数码/职场...） |
| lives | 10 | 直播列表（哲学/球鞋/历史/美妆...） |
| notifications | 7 | comments / likes / follow 三组 |
| messages | 3 | 消息会话 |
| note_details | 10 | 对应 notes 的详情正文 |
| **合计** | **51** | |

---

## 八、重置数据库

如需重置（数据损坏或环境变更时）：

```bash
# 在 MySQL 终端里
DROP DATABASE xiaohongshu;

# 然后在项目根目录重新执行迁移
node migrate.js
```

migrate.js 每次执行会：先 DROP 旧表 → CREATE 新表 → INSERT 原始 JSON 数据，所以**可以反复执行，幂等安全**。
