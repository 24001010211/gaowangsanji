# 高级网页设计三级项目 - 小红书模仿站

## 项目信息
- 姓名：张凯悦
- 学号：24001010211
- 选题：模仿小红书（移动端/PC端二选一：PC端）
- 后端路径：路径A（Express + MySQL 8.4）
- 后端服务：Express（server.js，端口 5500） + MySQL 8.4 数据库（xiaohongshu，root/root@localhost:3306）

## 技术栈
- HTML5 + CSS3 + 原生 JavaScript (ES6+)
- Flex / Grid 布局
- Fetch API 异步请求
- Canvas / CSS 动画
- **Express 4** Web 框架
- **MySQL 8.4** 数据库（mysql2/promise 驱动）
- **Node.js 原生 crypto** 模块（PBKDF2 密码加密）

## 命名规范
- 类名前缀：`Zhang` 开头（如 `ZhangCard`, `ZhangSidebar`）
- CSS 前缀：`zhang-` 用于 BEM 风格（如 `zhang-card__title`）
- JS 变量/函数：`zhang` 驼峰开头（如 `zhangSwitchPage`, `zhangNotesData`）
- JSON 表名：`zhang_` 前缀（如 `zhang_code`, `zhang_data`）
- 文件头注释：含姓名、学号、时间
- 统一响应壳：所有接口返回 `{ zhang_code, zhang_msg, zhang_data }`

## 目录结构
```
├── index.html              # 首页入口（侧边栏 + 瀑布流 + Canvas粒子动画）
├── server.js               # Express + MySQL 后端（路由 + 鉴权 + AI代理 + 静态缓存禁用）
├── package.json            # 依赖：express / mysql2 / cors
├── migrate.js              # 数据迁移脚本（data/*.json → MySQL xiaohongshu）
├── README.md               # 项目说明（运行步骤、技术栈、亮点）
├── AGENTS.md               # 本文件（项目规则）
├── .gitignore              # Git 忽略规则
├── 211-zky-prompt.md       # 提示词记录（17条）
├── 211-zky-interface.md    # 接口文档（20个API完整说明）
├── 211-zky-database.md     # 数据库文档（MySQL 建表 + 字段说明）
│
├── css/                    # 样式文件（12个）
│   ├── common.css          #   公共：reset、侧边栏、卡片、tab
│   ├── zhangkaiyue.css     #   主样式：变量、动画、点点AI、后台（合并版，含 common.css 内容）
│   ├── home.css            #   首页专属
│   ├── red.css             #   RED/购物页
│   ├── live.css            #   直播页
│   ├── diandian.css        #   点点AI页
│   ├── publish.css         #   发布页
│   ├── notify.css          #   通知页
│   ├── message.css         #   消息页
│   ├── me.css              #   我的页
│   ├── login.css           #   登录页
│   ├── register.css        #   注册页
│   └── detail.css          #   笔记详情页
│
├── js/                     # JS文件（13个）
│   ├── common.js           #   公共：侧边栏、导航、工具函数、requireLogin
│   ├── api.js              #   统一接口封装
│   ├── admin.js            #   后台管理：仪表盘、笔记/用户/分类CRUD
│   ├── home.js             #   首页逻辑
│   ├── red.js              #   RED页逻辑
│   ├── live.js             #   直播页逻辑
│   ├── diandian.js         #   点点AI逻辑（打字机、上下文、快捷提问）
│   ├── publish.js          #   发布页逻辑
│   ├── notify.js           #   通知页逻辑
│   ├── message.js          #   消息页逻辑
│   ├── me.js               #   我的页逻辑
│   ├── login.js            #   登录逻辑（表单校验、token持久化）
│   ├── register.js         #   注册逻辑（图形验证码、密码强度）
│   └── detail.js           #   详情页逻辑（URL传参、点赞收藏评论）
│
├── pages/                  # 子页面（12个）
│   ├── admin.html          #   后台管理（登录页 + 仪表盘 + CRUD）
│   ├── red.html            #   RED购物页
│   ├── live.html           #   直播页
│   ├── diandian.html       #   点点AI页
│   ├── publish.html        #   发布页
│   ├── notify.html         #   通知页
│   ├── message.html        #   消息页
│   ├── me.html             #   我的页
│   ├── login.html          #   登录页
│   ├── register.html       #   注册页
│   └── detail.html         #   笔记详情页
│
├── data/                   # 原始 JSON 数据（已迁移到 MySQL，保留作备份/参考）
│   ├── notes.json          #   首页笔记（10条，id 1-10）
│   ├── red-notes.json      #   RED购物笔记（10条，id 101-110）
│   ├── lives.json          #   直播列表（10条）
│   ├── users.json          #   用户数据（密码已PBKDF2加密）
│   ├── notifications.json  #   通知列表（comment/like/follow三组）
│   ├── messages.json       #   消息列表（多会话多消息）
│   └── note-detail.json    #   笔记详情模板
│
├── img/                    # 图片资源（本地，35+张）
└── fonts/                  # 图标字体（iconfont + echarts.min.js）
```

## 已完成页面（共12个）
| # | 页面 | 层级 | 功能 |
|---|------|------|------|
| 1 | index.html | 一级 | 侧边栏导航 + 搜索 + 分类tabs + 双列瀑布流 + Canvas粒子动画 |
| 2 | pages/red.html | 二级 | RED购物页，带图片底部渐变浮层(overlay) |
| 3 | pages/detail.html | 三级 | URL传参 ?id=N + 动态fetch详情 + 点赞/收藏/评论 |
| 4 | pages/login.html | — | 表单校验 + 密码加密接口 + token存localStorage + redirect回跳 |
| 5 | pages/register.html | — | 图形验证码 + 密码强度检测 + 注册接口 |
| 6 | pages/me.html | — | 个人资料 + 笔记/收藏/点赞tab |
| 7 | pages/live.html | — | 直播卡片 + LIVE角标 + 观看数 |
| 8 | pages/notify.html | — | 评论/@、赞/收藏、关注 三类tab |
| 9 | pages/message.html | — | 左侧会话列表 + 右侧聊天窗口 |
| 10 | pages/publish.html | — | 创作服务平台（全页覆盖） |
| 11 | pages/diandian.html | — | AI对话（打字机、思考动画、快捷提问、历史记录） |
| 12 | pages/admin.html | — | 后台管理（登录 + 仪表盘 + 笔记/用户/分类CRUD + ECharts图表） |

## 接口清单（共20个，Express + MySQL 8.4）

### 前台接口（11个，无需登录）
| 接口 | 方法 | 数据来源 | 说明 |
|------|------|----------|------|
| /api/notes | GET | MySQL `notes` 表 | 笔记列表（支持category/keyword筛选） |
| /api/notes/detail | GET | `notes`+`note_details` 联合 | 笔记详情（按id匹配） |
| /api/search | GET | `notes` 表过滤 | 关键词搜索 |
| /api/red/notes | GET | `red_notes` 表 | RED购物笔记 |
| /api/lives | GET | `lives` 表 | 直播列表 |
| /api/notifications | GET | `notifications` 表 | 通知列表（comment/like/follow三组） |
| /api/messages | GET | `messages` 表 | 消息列表 |
| /api/users | GET | `users` 表 | 用户信息（剔除password） |
| /api/login | POST | `users` 表 | 登录校验（PBKDF2加密比对） |
| /api/register | POST | `users` 表 | 注册（密码自动加密存储） |
| /api/ai/chat | POST | 代理智谱AI | 点点AI对话（后端代理转发，密钥安全） |

### 后台管理接口（9个，需 token 鉴权）
| 接口 | 方法 | 说明 |
|------|------|------|
| /api/admin/notes | GET | 笔记列表（支持kw/category筛选 + page/size分页） |
| /api/admin/notes | POST | 新增笔记 |
| /api/admin/notes/:id | PUT | 编辑笔记 |
| /api/admin/notes/:id | DELETE | 删除笔记 |
| /api/admin/users | GET | 用户列表（搜索+分页） |
| /api/admin/users | POST | 新增用户（密码自动加密） |
| /api/admin/users/:id | PUT | 编辑用户 |
| /api/admin/users/:id | DELETE | 删除用户 |
| /api/admin/categories | GET | 分类统计（ECharts饼图数据源） |
| /api/admin/stat/overview | GET | 仪表盘总览（总笔记/总用户/总点赞 + 分类统计） |

## 安全机制
- 🔒 **密码加密**：PBKDF2-HMAC-SHA256，迭代100000次 + 每条用户独立16字节随机盐
- 🔒 **token鉴权**：`zhang_token_` 前缀，后台接口统一校验
- 🔒 **密钥安全**：智谱AI API Key 仅存于 server.js 后端，前端无法获取
- 🔒 **安全返回**：登录/注册返回的 user 对象自动剔除 password 字段

## 本地运行
```bash
# 前置条件：MySQL 8.4 已启动，root/root
# 1. 安装依赖（首次运行）
node "D:\课程文件代码\高级网页设计软件\node_modules\npm\bin\npm-cli.js" install --registry https://registry.npmmirror.com

# 2. 初始化数据库（首次运行）
node migrate.js

# 3. 启动服务
node server.js
# 打开 http://localhost:5500/
# 测试账号：zhangkaiyue / 123456
```