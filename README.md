# ZhangRed · 小红书模仿站

> 高级网页设计三级项目 | 张凯悦 | 学号 24001010211

---

## 一、项目概况

| 项目 | 说明 |
|------|------|
| 选题 | 模仿小红书（RED） |
| 端 | PC 端 |
| 后端路径 | 路径 A（Express 4 + MySQL 8.4） |
| 架构 | MPA 多页面应用，前后端分离 |
| 命名规范 | 所有类名/变量/函数/表名以 `Zhang` 或 `zhang` 前缀 |

---

## 二、技术栈

| 分类 | 技术 |
|------|------|
| 结构 | HTML5（语义化标签 header/main/footer/nav/section） |
| 样式 | CSS3（Flex + Grid 布局、CSS 变量、transition、animation、响应式媒体查询） |
| 行为 | 原生 JavaScript（ES6+：let/const、箭头函数、forEach、URLSearchParams、Promise、fetch） |
| 后端 | **Express 4** Web 框架 + **mysql2/promise** 连接池 |
| 数据库 | **MySQL 8.4 Community Server**（数据库名 `xiaohongshu`，7 张表，utf8mb4） |
| 密码加密 | Node.js 原生 **crypto** 模块（PBKDF2-HMAC-SHA256，10万次迭代 + 16字节随机盐） |
| 网络 | Fetch API 异步请求后端 RESTful 接口 |
| AI | 智谱 AI（glm-4-flash）后端代理，密钥安全 |
| 动画 | Canvas 粒子连线动画、CSS transition hover 过渡、CSS @keyframes 进场动画 |
| 存储 | localStorage 保存 token、用户信息；MySQL 持久化所有业务数据 |

---

## 三、目录结构

```
zhangred/
├── index.html              # 首页入口
├── server.js               # Express + MySQL 后端（路由 + 鉴权 + AI 代理 + 静态缓存禁用）
├── package.json            # 依赖：express / mysql2 / cors
├── migrate.js              # 数据迁移脚本（data/*.json → MySQL xiaohongshu）
├── AGENTS.md               # 项目规则（命名/目录/接口）
├── README.md               # 本文件
├── 211-zky-interface.md    # 接口文档（20 个 API）
├── 211-zky-database.md     # 数据库文档（MySQL 建表 + 字段说明）
├── 211-zky-prompt.md       # 提示词记录
│
├── css/                    # 样式文件（12 个）
│   ├── common.css          #   公共样式：reset、侧边栏、卡片、tab
│   ├── zhangkaiyue.css     #   主样式：变量、动画、点点AI、后台（合并版，含 common.css 内容）
│   ├── home.css            #   首页专属
│   ├── red.css             #   RED/购物页
│   ├── live.css            #   直播页
│   ├── diandian.css        #   点点 AI 页
│   ├── publish.css         #   发布页
│   ├── notify.css          #   通知页
│   ├── message.css         #   消息页
│   ├── me.css              #   我的页
│   ├── login.css           #   登录页
│   ├── register.css        #   注册页
│   └── detail.css          #   笔记详情页
│
├── js/                     # 脚本文件（13 个）
│   ├── common.js           #   公共：侧边栏、导航、工具函数、requireLogin 拦截
│   ├── api.js              #   统一接口封装（fetch /api/xxx 路由）
│   ├── home.js             #   首页逻辑
│   ├── red.js / live.js / diandian.js / publish.js
│   ├── notify.js / message.js / me.js
│   ├── login.js / register.js / detail.js
│   └── admin.js            #   后台管理（仪表盘 + CRUD + ECharts）
│
├── pages/                  # 子页面（12 个）
│   ├── admin.html          #   后台管理（登录 + 仪表盘 + CRUD）
│   ├── red.html / live.html / diandian.html / publish.html
│   ├── notify.html / message.html / me.html
│   ├── login.html / register.html / detail.html
│
├── data/                   # 原始 JSON 数据（已迁移到 MySQL，保留作备份）
│   ├── notes.json          #   笔记列表
│   ├── note-detail.json    #   笔记详情模板
│   ├── red-notes.json      #   RED 购物笔记
│   ├── lives.json          #   直播列表
│   ├── users.json          #   用户数据
│   ├── notifications.json  #   通知列表
│   └── messages.json       #   消息列表
│
├── img/                    # 本地图片资源（35+ 张）
└── fonts/                  # 本地图标字体（iconfont + echarts.min.js）
```

---

## 四、页面清单（共 12 页）

| # | 页面文件 | 页面名称 | 层级 | 必选 | 主要功能 |
|---|---------|---------|------|------|---------|
| 1 | index.html | 首页 | 一级 | ✅ | 侧边栏导航、搜索框、分类 tabs、双列瀑布流卡片、Canvas 粒子动画、点击跳转详情 |
| 2 | pages/red.html | RED 购物页 | 二级 | ✅ | 购物分类、带图片底部渐变浮层的卡片列表 |
| 3 | pages/detail.html | 笔记详情页 | 三级 | ✅ | URL 传参 `?id=N`、fetch 加载详情、点赞/收藏/评论 |
| 4 | pages/login.html | 登录页 | — | ✅ | 表单校验（实时+提交）、密码 PBKDF2 加密接口、token 存 localStorage、redirect 回跳 |
| 5 | pages/register.html | 注册页 | — | ✅ | 用户名/密码/确认密码校验、**图形验证码**、密码强度检测、注册接口 |
| 6 | pages/me.html | 我的页 | — | ✅ | 个人资料、笔记/收藏/点赞 tab 切换 |
| 7 | pages/live.html | 直播页 | — | 自选 | 直播卡片 + LIVE 角标 + 观看数 |
| 8 | pages/notify.html | 通知页 | — | 自选 | 评论/@、赞/收藏、关注 三类 tab |
| 9 | pages/message.html | 消息页 | — | 自选 | 左侧会话列表 + 右侧聊天窗口 |
| 10 | pages/publish.html | 发布页 | — | 自选 | 创作服务平台 |
| 11 | pages/diandian.html | 点点 AI 页 | — | 自选 | AI 对话（打字机效果、思考动画、快捷提问、历史记录） |
| 12 | pages/admin.html | 后台管理 | — | 自选 | 登录 + 仪表盘 + 笔记/用户/分类 CRUD + ECharts 图表 |

---

## 五、接口清单（20 个，Express + MySQL）

所有接口统一返回格式：
```json
{ "zhang_code": 200, "zhang_msg": "success", "zhang_data": { ... } }
```

### 前台接口（11 个，无需登录）

| 接口 | 方法 | 数据来源 | 说明 |
|------|------|----------|------|
| `/api/notes` | GET | MySQL `notes` 表 | 笔记列表（支持 category/keyword 筛选） |
| `/api/notes/detail?id=` | GET | `notes`/`red_notes` + `note_details` 联合 | 笔记详情 |
| `/api/search?kw=` | GET | `notes` 表过滤 | 关键词搜索 |
| `/api/red/notes` | GET | `red_notes` 表 | RED 购物笔记 |
| `/api/lives` | GET | `lives` 表 | 直播列表 |
| `/api/notifications?group=` | GET | `notifications` 表 | 通知列表（comment/likes/follow） |
| `/api/messages` | GET | `messages` 表 | 消息会话列表 |
| `/api/users` | GET | `users` 表 | 用户信息（剔除 password） |
| `/api/login` | POST | `users` 表 | 登录校验（PBKDF2 密码比对） |
| `/api/register` | POST | `users` 表 | 注册（密码自动加密） |
| `/api/ai/chat` | POST | 代理智谱 AI | 点点 AI 对话（后端代理，密钥安全） |

### 后台管理接口（9 个，需 token 鉴权 `zhang_token_` 前缀）

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/admin/notes` | GET | 笔记列表（支持 kw 搜索 + page/size 分页） |
| `/api/admin/notes` | POST | 新增笔记 |
| `/api/admin/notes/:id` | PUT | 编辑笔记 |
| `/api/admin/notes/:id` | DELETE | 删除笔记 |
| `/api/admin/users` | GET | 用户列表（搜索 + 分页） |
| `/api/admin/users` | POST | 新增用户（密码自动加密） |
| `/api/admin/users/:id` | PUT | 编辑用户 |
| `/api/admin/users/:id` | DELETE | 删除用户 |
| `/api/admin/categories` | GET | 分类统计（ECharts 饼图数据源） |
| `/api/admin/stat/overview` | GET | 仪表盘总览 |

---

## 六、本地运行

### 前置条件

- **MySQL 8.4** 已启动，账号 `root` / `root`
- **Node.js** 已安装（推荐 18+）

### 步骤

```bash
# 1. 进入项目目录
cd d:\高级网页设计三级项目

# 2. 安装依赖（首次运行）
npm install --registry https://registry.npmmirror.com

# 3. 初始化数据库（首次运行）
node migrate.js
# 输出：✅ MySQL 连接成功 → ✅ 数据库 xiaohongshu 已就绪 → ✅ 7 张表已创建 → 🎉 全部迁移完成

# 4. 启动服务
node server.js
# 输出：✅ MySQL 连接成功 (xiaohongshu) → ZhangRed 小红书模仿站 (Express + MySQL)

# 5. 浏览器打开
http://localhost:5500/
```

### 重置数据库

```bash
node migrate.js
# 会自动 DROP 旧表 → CREATE 新表 → 导入 data/*.json 全部数据（幂等安全，可反复执行）
```

### ⚠️ 注意事项

- 必须先启动 MySQL，否则 server.js 会报 `MySQL 连接失败`
- 服务端口默认 `5500`，如被占用可修改 `server.js` 中的 `PORT` 常量
- 智谱 AI 接口需要网络通畅，否则 `/api/ai/chat` 会返回 502

---

## 七、功能亮点

### 交互与动效（≥6 种）

| # | 效果 | 实现方式 | 文件 |
|---|------|---------|------|
| 1 | Tab 选项卡切换 | `addEventListener` + `classList.toggle` | index.html / common.js |
| 2 | 卡片逐个进场动画 | CSS `@keyframes zhangCardIn` + `animation-delay` | css/common.css |
| 3 | 卡片 hover 抬升 + 图片放大 | CSS `transition` + `transform: scale()` | css/common.css |
| 4 | **Canvas 粒子连线动画**（背景） | Canvas API + requestAnimationFrame + 距离判断连线 | index.html 内联 script |
| 5 | 登录态持久化 | `localStorage.setItem / getItem`（前端）+ MySQL（后端持久化） | login.js |
| 6 | **表单实时校验** | `input` 事件监听 + 正则校验 | login.js / register.js |
| 7 | **点点 AI 打字机效果** | `setInterval` 逐字显示 + 思考动画 + 历史上下文 | diandian.js |
| 8 | **URL 传参详情加载** | `URLSearchParams` 取 id → fetch 详情接口 | detail.html |
| 9 | **响应式布局** | Grid + `@media` 媒体查询（1600/1200/900px 断点） | css/common.css |

### 登录注册（高阶功能）

| 功能 | 实现 |
|------|------|
| 图形验证码 | `<canvas>` 动态绘制 4 位字符 + 干扰线，点击刷新 |
| 密码强度检测 | 正则分级（弱/中/强），实时进度条提示 |
| PBKDF2 密码加密 | 10万次迭代 + 每条用户独立 16 字节随机盐 + `crypto.timingSafeEqual` 防时序攻击 |
| 登录态保持 | localStorage 存 `zhang_token` + `zhang_currentUser`，刷新不丢失 |
| 登录拦截 | 统一 `requireLogin()` 工具函数，未登录跳 login.html 并带 `?redirect=原页面` |
| 安全返回 | 登录/注册接口自动剔除 user 对象中的 password 字段 |

### 后台管理（高阶功能）

| 功能 | 实现 |
|------|------|
| Token 鉴权 | Express 中间件 `zkyAuth` 统一校验 `zhang_token_` 前缀 |
| 笔记 CRUD | GET/POST/PUT/DELETE 覆盖 notes + red_notes 两张表 |
| 用户 CRUD | 新增用户自动 PBKDF2 加密，修改用户可选是否重置密码 |
| ECharts 图表 | 分类统计饼图 + 仪表盘总览数据 |
| 搜索 + 分页 | 后台笔记/用户列表支持 kw 模糊搜索 + page/size 分页 |

### 动画覆盖（≥3 处，覆盖 2 种以上技术）

| 动画 | 技术 |
|------|------|
| 首页背景粒子连线 | **Canvas**（requestAnimationFrame + 距离计算） |
| 卡片进场 + hover 过渡 | **CSS transition + @keyframes** |
| 侧边栏图标 hover 缩放 | **CSS transform** |
| 点点 AI 打字机 | **JavaScript setInterval + DOM innerHTML** |

---

## 八、登录测试账号

| 账号 | 密码 | 说明 |
|------|------|------|
| `zhangkaiyue` | `123456` | 主测试账号（已在 MySQL users 表中） |

注册页面也可以自行创建新账号（**持久化保存在 MySQL 中**，重启服务不丢失）。

---

## 九、安全机制

| 安全项 | 实现 |
|--------|------|
| 密码加密 | PBKDF2-HMAC-SHA256（10万次迭代 + 16字节独立随机盐） |
| Token 鉴权 | `zhang_token_` 前缀，后台接口中间件统一校验 |
| 密钥安全 | 智谱 AI API Key 仅存于 server.js 后端，前端无法获取 |
| 时序攻击防护 | `crypto.timingSafeEqual` 比较密码哈希 |
| 安全返回 | 登录/注册接口自动剔除 password 字段 |
| MySQL 连接池 | 限制 10 连接上限，自动回收 |

---

## 十、提交清单

| 产出物 | 路径 |
|--------|------|
| 项目源码（12 页 + 12 CSS + 13 JS + 7 JSON + 1 Express 后端） | 项目根目录 |
| 依赖声明 | package.json |
| 数据库迁移脚本 | migrate.js |
| 项目规则 | AGENTS.md |
| 项目说明 | README.md（本文件） |
| 接口文档 | 211-zky-interface.md |
| 数据库文档 | 211-zky-database.md |
| 提示词记录 | 211-zky-prompt.md |
| 数据库 | MySQL `xiaohongshu`（7 张表，51 条数据） |
