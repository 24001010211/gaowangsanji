# ZhangRed · 小红书模仿站

> 高级网页设计三级项目 | 张凯悦 | 学号 24001010211

---

## 一、项目概况

| 项目 | 说明 |
|------|------|
| 选题 | 模仿小红书（RED） |
| 端 | PC 端 |
| 后端路径 | 路径 C（本地 JSON / mock） |
| 架构 | MPA 多页面应用，前后端分离 |
| 命名规范 | 所有类名/变量/函数/表名以 `Zhang` 或 `zhang` 前缀 |

---

## 二、技术栈

| 分类 | 技术 |
|------|------|
| 结构 | HTML5（语义化标签 header/main/footer/nav/section） |
| 样式 | CSS3（Flex + Grid 布局、CSS 变量、transition、animation、响应式媒体查询） |
| 行为 | 原生 JavaScript（ES6+：let/const、箭头函数、forEach、URLSearchParams、Promise、fetch） |
| 网络 | Fetch API 异步请求本地 JSON 数据 |
| 动画 | Canvas 粒子连线动画、CSS transition hover 过渡、CSS @keyframes 进场动画 |
| 存储 | localStorage 保存 token、用户信息、评论数据 |
| 服务 | Node.js 原生 http 模块静态文件服务器（server.js，端口 5500） |
| 数据 | 本地 JSON 模拟 RESTful 接口 |

---

## 三、目录结构

```
zhangred/
├── index.html              # 首页入口
├── server.js               # Node.js 静态文件服务器
├── AGENTS.md               # 项目规则（命名/目录/接口）
├── css/                    # 样式文件（12 个）
│   ├── common.css          #   公共样式：reset、侧边栏、底部导航、卡片、tab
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
├── js/                     # 脚本文件（12 个）
│   ├── common.js           #   公共：侧边栏、导航、工具函数、requireLogin 拦截
│   ├── api.js              #   统一接口封装（mock 层）
│   ├── home.js / red.js / live.js / diandian.js / publish.js
│   ├── notify.js / message.js / me.js
│   ├── login.js / register.js / detail.js
├── pages/                  # 子页面（10 个）
│   ├── red.html / live.html / diandian.html / publish.html
│   ├── notify.html / message.html / me.html
│   ├── login.html / register.html / detail.html
├── data/                   # 模拟接口数据（7 个 JSON）
│   ├── notes.json          #   笔记列表
│   ├── note-detail.json    #   笔记详情（10 条，对应 notes id 1-10）
│   ├── red-notes.json      #   RED 购物笔记
│   ├── lives.json          #   直播列表
│   ├── users.json          #   用户数据
│   ├── notifications.json  #   通知列表
│   └── messages.json       #   消息列表
├── img/                    # 本地图片资源
└── nfont/                  # 本地图标字体
```

---

## 四、页面清单（共 11 页）

| # | 页面文件 | 页面名称 | 层级 | 必选 | 主要功能 |
|---|---------|---------|------|------|---------|
| 1 | index.html | 首页 | 一级 | ✅ | 侧边栏导航、搜索框、分类 tabs、5 列瀑布流卡片、Canvas 粒子动画、点击跳转详情 |
| 2 | pages/red.html | RED 购物页 | 二级 | ✅ | 购物分类、卡片列表 |
| 3 | pages/detail.html | 笔记详情页 | 三级 | ✅ | URL 传参 `?id=N`、fetch 加载详情、点赞/收藏/评论、评论持久化 |
| 4 | pages/login.html | 登录页 | — | ✅ | 表单校验（实时+提交）、接口调用、token 存 localStorage、redirect 回跳 |
| 5 | pages/register.html | 注册页 | — | ✅ | 用户名/密码/确认密码校验、**图形验证码**（高阶功能）、密码强度检测、接口调用 |
| 6 | pages/me.html | 我的页 | — | ✅ | 个人资料、笔记/收藏/点赞 tab 切换 |
| 7 | pages/live.html | 直播页 | — | 自选 | 直播卡片 + LIVE 角标 |
| 8 | pages/notify.html | 通知页 | — | 自选 | 评论/@、赞/收藏、关注 三类 tab |
| 9 | pages/message.html | 消息页 | — | 自选 | 左侧会话列表 + 右侧聊天窗口 |
| 10 | pages/publish.html | 发布页 | — | 自选 | 创作服务平台 |
| 11 | pages/diandian.html | 点点 AI 页 | — | 自选 | AI 搜索对话界面 |

---

## 五、接口清单（本地 JSON Mock）

| 接口 | 方法 | 数据来源 | 说明 |
|------|------|----------|------|
| `/api/notes` | GET | data/notes.json | 笔记列表（支持分类筛选） |
| `/api/notes/:id` | GET | data/note-detail.json | 笔记详情（按 id 匹配） |
| `/api/search` | GET | data/notes.json 过滤 | 搜索笔记 |
| `/api/red/notes` | GET | data/red-notes.json | RED 购物笔记 |
| `/api/lives` | GET | data/lives.json | 直播列表 |
| `/api/notifications` | GET | data/notifications.json | 通知列表 |
| `/api/messages` | GET | data/messages.json | 消息列表 |
| `/api/users` | GET | data/users.json | 用户信息 |
| `/api/login` | POST | data/users.json | 登录校验，返回 token |
| `/api/register` | POST | data/users.json | 注册，追加用户 |

所有接口在 `js/api.js` 中统一封装，使用 `fetch` + `Promise` 返回，响应格式：

```json
{ "code": 0, "msg": "ok", "data": { ... } }
```

---

## 六、本地运行

### 方式一：Node.js 静态服务器（推荐）

```bash
# 1. 进入项目目录
cd /d d:\高级网页设计三级项目

# 2. 启动服务器
node server.js

# 3. 浏览器打开
http://localhost:5500/
```

> 服务器启动后终端显示：
> ```
> ============================================
>   ZhangRed 小红书模仿站 启动成功！
>   预览地址: http://localhost:5500/
> ============================================
> ```

### 方式二：其他 HTTP 服务器

如果电脑没装 Node.js，可以用 VS Code 的 **Live Server 插件**（右键 index.html → Open with Live Server），或 Python：

```bash
python -m http.server 5500
```

### ⚠️ 注意事项

- **必须通过 HTTP 服务器访问**，不能直接双击 `index.html` 打开（Fetch 本地 JSON 会被浏览器 CORS 策略拦截）
- **服务器终端不能关闭**，关闭则页面不可访问
- 端口默认 `5500`，如被占用可修改 `server.js` 中的 `PORT` 常量

---

## 七、功能亮点

### 交互与动效（≥6 种）

| # | 效果 | 实现方式 | 文件 |
|---|------|---------|------|
| 1 | Tab 选项卡切换 | `addEventListener` + `classList.toggle` | index.html / common.js |
| 2 | 卡片逐个进场动画 | CSS `@keyframes zhangCardIn` + `animation-delay` | css/common.css |
| 3 | 卡片 hover 抬升 + 图片放大 | CSS `transition` + `transform: scale()` | css/common.css |
| 4 | **Canvas 粒子连线动画**（背景） | Canvas API + requestAnimationFrame + 距离判断连线 | index.html 内联 script |
| 5 | 本地存储（登录态/评论） | `localStorage.setItem / getItem` | login.js / detail.js |
| 6 | **表单实时校验** | `input` 事件监听 + 正则校验 | login.js / register.js |
| 7 | **搜索过滤** | Fetch + 关键词 includes 匹配 | js/api.js |
| 8 | **URL 传参详情加载** | `URLSearchParams` 取 id → fetch 详情接口 | detail.html |
| 9 | **响应式布局** | Grid + `@media` 媒体查询（1600/1200/900px 断点） | css/common.css |

### 登录注册（高阶功能）

| 功能 | 实现 |
|------|------|
| 图形验证码 | `<canvas>` 动态绘制 4 位字符 + 干扰线，点击刷新 |
| 密码强度检测 | 正则分级（弱/中/强），实时进度条提示 |
| 登录态保持 | localStorage 存 `token` + `userInfo`，刷新不丢失 |
| 登录拦截 | 统一 `requireLogin()` 工具函数，未登录跳 login.html 并带 `?redirect=原页面` |
| 表单校验 | 必填 + 格式正则 + 确认密码一致性 + 错误提示 |

### 动画覆盖（≥3 处，覆盖 2 种以上技术）

| 动画 | 技术 |
|------|------|
| 首页背景粒子连线 | **Canvas**（requestAnimationFrame + 距离计算） |
| 卡片进场 + hover 过渡 | **CSS transition + @keyframes** |
| 侧边栏图标 hover 缩放 | **CSS transform** |

---

## 八、登录测试账号

| 账号 | 密码 |
|------|------|
| `zhangkaiyue` | `123456` |
| `Louis` | `123456` |
| `阿黛` | `123456` |

注册页面也可以自行创建新账号（数据保存在 localStorage，mock 层会识别）。

---

## 九、提交清单

| 产出物 | 路径 |
|--------|------|
| 项目源码（11 页 + 12 CSS + 12 JS + 7 JSON） | 项目根目录 |
| 项目规则 | AGENTS.md |
| 项目说明 | README.md（本文件） |
| Git 仓库 | `.git/`（已初始化） |
| 本地运行命令 | `node server.js` → http://localhost:5500/ |
