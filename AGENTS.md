# 高级网页设计三级项目 - 小红书模仿站

## 项目信息
- 姓名：张凯悦
- 学号：24001010211
- 选题：模仿小红书（移动端/PC端二选一：PC端）
- 后端路径：路径C（本地JSON / mock）

## 技术栈
- HTML5 + CSS3 + 原生 JavaScript (ES6+)
- Flex / Grid 布局
- Fetch API 异步请求
- Canvas / CSS 动画
- 本地 JSON 模拟接口

## 命名规范
- 类名前缀：`Zhang` 开头（如 `ZhangCard`, `ZhangSidebar`）
- CSS 前缀：`zhang-` 用于 BEM 风格（如 `zhang-card__title`）
- JS 变量/函数：`zhang` 驼峰开头（如 `zhangSwitchPage`, `zhangNotesData`）
- JSON 表名：`zhang_` 前缀（如 `zhang_notes`, `zhang_users`）
- 文件头注释：含姓名、学号、时间

## 目录结构
```
├── index.html              # 首页入口
├── agents.md               # 本文件
├── css/                    # 样式文件
│   ├── common.css          # 公共样式（reset、侧边栏、底部导航、卡片、tab等）
│   ├── home.css            # 首页专属
│   ├── red.css             # RED/购物页
│   ├── live.css            # 直播页
│   ├── diandian.css        # 点点AI页
│   ├── publish.css         # 发布页
│   ├── notify.css          # 通知页
│   ├── message.css         # 消息页
│   ├── me.css              # 我的页
│   ├── login.css           # 登录页
│   ├── register.css        # 注册页
│   └── detail.css          # 笔记详情页
├── js/                     # JS文件
│   ├── common.js           # 公共脚本（侧边栏、导航、工具函数）
│   ├── api.js              # 统一接口封装
│   ├── home.js             # 首页逻辑
│   ├── red.js              # RED页逻辑
│   ├── live.js             # 直播页逻辑
│   ├── diandian.js         # 点点AI逻辑
│   ├── publish.js          # 发布页逻辑
│   ├── notify.js           # 通知页逻辑
│   ├── message.js          # 消息页逻辑
│   ├── me.js               # 我的页逻辑
│   ├── login.js            # 登录逻辑
│   ├── register.js         # 注册逻辑
│   └── detail.js           # 详情页逻辑
├── pages/                  # 子页面
│   ├── red.html
│   ├── live.html
│   ├── diandian.html
│   ├── publish.html
│   ├── notify.html
│   ├── message.html
│   ├── me.html
│   ├── login.html
│   ├── register.html
│   └── detail.html
├── data/                   # 模拟接口数据
│   ├── notes.json          # 笔记列表
│   ├── users.json          # 用户数据
│   ├── lives.json          # 直播列表
│   ├── notifications.json  # 通知列表
│   ├── messages.json       # 消息列表
│   └── note-detail.json    # 笔记详情
├── img/                    # 图片资源（本地）
└── nfont/                  # 图标字体（本地）
```

## 已完成页面（原三级项目.html 拆分来源）
1. 首页 home - 推荐/穿搭/美食等分类tab + 瀑布流卡片
2. RED（购物）- 类似首页结构
3. 点点 AI - AI 搜索对话页面
4. 直播 live - 直播卡片 + 直播角标
5. 发布 publish - 创作服务平台（全页覆盖）
6. 通知 notify - 评论/@、赞/收藏、关注 三类tab
7. 消息 message - 左侧会话列表 + 右侧聊天窗口
8. 我的 me - 个人资料 + 笔记/收藏/点赞 tab

## 待建页面
- 登录页 login.html
- 注册页 register.html
- 笔记详情页 detail.html

## 接口清单（路径C，本地JSON）
| 接口 | 方法 | 数据来源 | 说明 |
|------|------|----------|------|
| /api/notes | GET | data/notes.json | 笔记列表（支持分类筛选、分页） |
| /api/notes/:id | GET | data/note-detail.json | 笔记详情 |
| /api/search | GET | data/notes.json 过滤 | 搜索笔记 |
| /api/users | GET | data/users.json | 用户信息 |
| /api/lives | GET | data/lives.json | 直播列表 |
| /api/notifications | GET | data/notifications.json | 通知列表 |
| /api/messages | GET | data/messages.json | 消息列表 |
| /api/login | POST | data/users.json | 登录校验 |
| /api/register | POST | data/users.json | 注册 |
