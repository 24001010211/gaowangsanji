/*
 * 张凯悦 24001010211
 * 2026-12-08
 * server.js - Express + MySQL 版后端（路径 A）
 * 数据库: xiaohongshu (root/root @ localhost:3306)
 */

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const PORT = 5500;
const ROOT = __dirname;

const DB_CONFIG = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'root',
  database: 'xiaohongshu',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true,
};

const pool = mysql.createPool(DB_CONFIG);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(ROOT, { etag: false, lastModified: false, cacheControl: false }));
app.use(function (req, res, next) {
  if (req.url.match(/\.(css|js|html)$/)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  }
  next();
});

// ========== 密码加密 ==========
function zkyHashPassword(pwd) {
  const salt = crypto.randomBytes(16).toString('base64');
  const hash = crypto.pbkdf2Sync(pwd, salt, 100000, 64, 'sha256').toString('base64');
  return salt + '$' + hash;
}

function zkyVerifyPassword(pwd, stored) {
  if (!stored || stored.indexOf('$') === -1) return false;
  const [salt, hash] = stored.split('$');
  const input = crypto.pbkdf2Sync(pwd, salt, 100000, 64, 'sha256').toString('base64');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(input));
}

// ========== 智谱 AI ==========
const ZHIPU = {
  API_KEY: 'dfbb6147c456481b8061a95c4725efc5.fXqZS5nW7I6zKhQi',
  URL: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
  MODEL: 'glm-4-flash',
};

// ========== 统一响应 ==========
function zkyOk(res, data, msg = 'success') {
  res.json({ zhang_code: 200, zhang_msg: msg, zhang_data: data });
}
function zkyFail(res, code, msg) {
  res.status(code >= 400 && code < 600 ? code : 200).json({ zhang_code: code, zhang_msg: msg, zhang_data: null });
}

// ========== 工具：JSON 字段解析 ==========
function parseTags(row) {
  if (!row) return row;
  if (typeof row.tags === 'string') {
    try { row.tags = JSON.parse(row.tags); } catch (e) { row.tags = []; }
  }
  return row;
}

// ========== Token 鉴权中间件 ==========
function zkyAuth(req, res, next) {
  const header = req.headers['authorization'] || req.headers['Authorization'] || '';
  const token = header.replace('Bearer ', '');
  if (!token || !token.startsWith('zhang_token_')) {
    return zkyFail(res, 401, '未登录');
  }
  next();
}

// ========== 合并 notes + red_notes ==========
async function zkyGetAllNotes() {
  const [a] = await pool.query('SELECT * FROM notes');
  const [b] = await pool.query('SELECT * FROM red_notes');
  return a.concat(b).map(parseTags);
}

function zkySplitAndSaveNotes(all) {
  const notes = all.filter(n => String(n.id).length <= 10);
  const redNotes = all.filter(n => String(n.id).length > 10);
  pool.query('DELETE FROM notes');
  pool.query('DELETE FROM red_notes');
  if (notes.length) {
    const placeholders = notes.map(() => '(?,?,?,?,?,?,?,?,?)').join(',');
    const vals = [];
    notes.forEach(n => vals.push(n.id, n.title, n.cover, n.author, n.authorAvatar || '', n.likes || 0, n.category, JSON.stringify(n.tags || []), n.overlay || ''));
    pool.query(`INSERT INTO notes (id,title,cover,author,authorAvatar,likes,category,tags,overlay) VALUES ${placeholders}`, vals);
  }
  if (redNotes.length) {
    const placeholders = redNotes.map(() => '(?,?,?,?,?,?,?,?,?)').join(',');
    const vals = [];
    redNotes.forEach(n => vals.push(n.id, n.title, n.cover, n.author, n.authorAvatar || '', n.likes || 0, n.category, JSON.stringify(n.tags || []), n.overlay || ''));
    pool.query(`INSERT INTO red_notes (id,title,cover,author,authorAvatar,likes,category,tags,overlay) VALUES ${placeholders}`, vals);
  }
}

// ============================================================
// 前台接口（无需鉴权）
// ============================================================

// GET /api/notes
app.get('/api/notes', async (req, res) => {
  try {
    const { category, keyword } = req.query;
    let [rows] = await pool.query('SELECT * FROM notes');
    rows = rows.map(parseTags);
    if (category && category !== '推荐') rows = rows.filter(n => n.category === category);
    if (keyword) {
      const kw = keyword.toLowerCase();
      rows = rows.filter(n =>
        (n.title || '').toLowerCase().includes(kw) ||
        (n.author || '').toLowerCase().includes(kw)
      );
    }
    zkyOk(res, { list: rows, total: rows.length });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/notes/detail?id=1
app.get('/api/notes/detail', async (req, res) => {
  try {
    const id = Number(req.query.id);
    if (!id) return zkyFail(res, 400, '缺少 id 参数');
    let [base] = await pool.query('SELECT * FROM notes WHERE id = ?', [id]);
    if (!base.length) [base] = await pool.query('SELECT * FROM red_notes WHERE id = ?', [id]);
    const [det] = await pool.query('SELECT * FROM note_details WHERE id = ?', [id]);
    if (!base.length && !det.length) return zkyFail(res, 404, '笔记不存在');
    const merged = { ...(parseTags(base[0]) || {}), ...(det[0] || {}) };
    zkyOk(res, merged);
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/search?kw=
app.get('/api/search', async (req, res) => {
  try {
    const kw = (req.query.kw || req.query.keyword || '').toLowerCase();
    let [rows] = await pool.query('SELECT * FROM notes');
    rows = rows.map(parseTags);
    if (kw) {
      rows = rows.filter(n =>
        (n.title || '').toLowerCase().includes(kw) ||
        (n.author || '').toLowerCase().includes(kw)
      );
    }
    zkyOk(res, { list: rows, total: rows.length });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/red/notes
app.get('/api/red/notes', async (req, res) => {
  try {
    const { category } = req.query;
    let [rows] = await pool.query('SELECT * FROM red_notes');
    rows = rows.map(parseTags);
    if (category && category !== '推荐') rows = rows.filter(n => n.category === category);
    zkyOk(res, { list: rows, total: rows.length });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/lives
app.get('/api/lives', async (req, res) => {
  try {
    const { category } = req.query;
    let [rows] = await pool.query('SELECT * FROM lives');
    rows = rows.map(r => ({ ...parseTags(r), isLive: !!r.isLive }));
    if (category && category !== '推荐') rows = rows.filter(l => l.category === category);
    zkyOk(res, { list: rows, total: rows.length });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/notifications?group=
app.get('/api/notifications', async (req, res) => {
  try {
    const { group } = req.query;
    let [rows] = await pool.query('SELECT * FROM notifications');
    if (group) rows = rows.filter(n => n.groupName === group);
    zkyOk(res, { list: rows, total: rows.length });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/messages
app.get('/api/messages', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM messages');
    const list = rows.map(r => ({ ...r, active: !!r.active }));
    zkyOk(res, { list, total: list.length });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/users
app.get('/api/users', async (req, res) => {
  try {
    const [users] = await pool.query('SELECT * FROM users');
    const safeAll = users.map(u => { const { password, ...rest } = u; return rest; });
    zkyOk(res, { currentUser: safeAll[0] || null, allUsers: safeAll });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return zkyFail(res, 400, '用户名和密码不能为空');
    const [rows] = await pool.query('SELECT * FROM users WHERE userName = ?', [username]);
    if (!rows.length || !zkyVerifyPassword(password, rows[0].password)) {
      return zkyFail(res, 401, '用户名或密码错误');
    }
    const { password: _, ...safeUser } = rows[0];
    zkyOk(res, { token: 'zhang_token_' + Date.now(), user: safeUser }, '登录成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// POST /api/register
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return zkyFail(res, 400, '用户名和密码不能为空');
    const [exist] = await pool.query('SELECT id FROM users WHERE userName = ?', [username]);
    if (exist.length) return zkyFail(res, 400, '用户名已被注册');
    const newId = 'user_' + Date.now();
    const hashed = zkyHashPassword(password);
    await pool.query('INSERT INTO users (id, userName, avatar, password) VALUES (?, ?, ?, ?)', [newId, username, '', hashed]);
    zkyOk(res, { token: 'zhang_token_' + Date.now(), user: { id: newId, userName: username, avatar: '' } }, '注册成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// POST /api/ai/chat
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, prompt, history } = req.body || {};
    const userMsg = message || prompt || '';
    if (!userMsg) return zkyFail(res, 400, '消息不能为空');
    const msgs = [
      { role: 'system', content: '你是"点点"，一个友善活泼的小红书 AI 助手。你擅长穿搭建议、美妆推荐、美食探店、生活攻略、学习笔记等内容。回答要简洁有趣，适当使用 emoji，符合小红书风格。' },
    ];
    (Array.isArray(history) ? history.slice(-10) : []).forEach(m => {
      if (m && m.role && m.content) msgs.push({ role: m.role, content: String(m.content) });
    });
    msgs.push({ role: 'user', content: String(userMsg) });

    const fetchFn = global.fetch || require('node-fetch');
    const resp = await fetchFn(ZHIPU.URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + ZHIPU.API_KEY },
      body: JSON.stringify({ model: ZHIPU.MODEL, messages: msgs, temperature: 0.7 }),
    });
    if (!resp.ok) return zkyFail(res, 502, '智谱AI接口错误：' + resp.status);
    const data = await resp.json();
    const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
    zkyOk(res, { reply: reply.trim() });
  } catch (e) { zkyFail(res, 500, 'AI服务暂时不可用：' + e.message); }
});

// ============================================================
// 后台管理接口（需 token 鉴权）
// ============================================================

// GET /api/admin/notes?kw=&page=1&size=10
app.get('/api/admin/notes', zkyAuth, async (req, res) => {
  try {
    const { kw, page, size } = req.query;
    let list = await zkyGetAllNotes();
    if (kw) {
      const k = kw.toLowerCase();
      list = list.filter(n =>
        (n.title || '').toLowerCase().includes(k) ||
        (n.author || '').toLowerCase().includes(k) ||
        (n.category || '').toLowerCase().includes(k) ||
        (Array.isArray(n.tags) && n.tags.some(t => (t || '').toLowerCase().includes(k)))
      );
    }
    const total = list.length;
    const p = Number(page) || 1;
    const s = Number(size) || 10;
    const start = (p - 1) * s;
    zkyOk(res, { list: list.slice(start, start + s), total, page: p, size: s });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// POST /api/admin/notes
app.post('/api/admin/notes', zkyAuth, async (req, res) => {
  try {
    const b = req.body || {};
    const newId = Date.now();
    const tags = b.tags ? b.tags.split(',').map(t => t.trim()) : [];
    const idStr = String(newId);
    const table = idStr.length > 10 ? 'red_notes' : 'notes';
    await pool.query(
      `INSERT INTO ${table} (id,title,cover,author,authorAvatar,likes,category,tags,overlay) VALUES (?,?,?,?,?,?,?,?,?)`,
      [newId, b.title || '无标题', b.cover || '', b.author || '匿名', '', Number(b.likes) || 0, b.category || '推荐', JSON.stringify(tags), '']
    );
    zkyOk(res, null, '新增成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// PUT /api/admin/notes/:id
app.put('/api/admin/notes/:id', zkyAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const b = req.body || {};
    const table = String(id).length > 10 ? 'red_notes' : 'notes';
    const [existing] = await pool.query(`SELECT id FROM ${table} WHERE id = ?`, [id]);
    if (!existing.length) return zkyFail(res, 404, '笔记不存在');
    await pool.query(
      `UPDATE ${table} SET title=?, cover=?, author=?, authorAvatar=?, likes=?, category=?, tags=?, overlay=? WHERE id=?`,
      [b.title || '', b.cover || '', b.author || '', b.authorAvatar || '', Number(b.likes) || 0, b.category || '', JSON.stringify(Array.isArray(b.tags) ? b.tags : []), b.overlay || '', id]
    );
    zkyOk(res, null, '修改成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// DELETE /api/admin/notes/:id
app.delete('/api/admin/notes/:id', zkyAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const table = String(id).length > 10 ? 'red_notes' : 'notes';
    await pool.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
    zkyOk(res, null, '删除成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/admin/users?kw=&page=1&size=10
app.get('/api/admin/users', zkyAuth, async (req, res) => {
  try {
    const { kw, page, size } = req.query;
    let [rows] = await pool.query('SELECT id, userName, avatar, bio, follows, fans, likesCollects FROM users');
    if (kw) {
      const k = kw.toLowerCase();
      rows = rows.filter(u => (u.userName || '').toLowerCase().includes(k));
    }
    const total = rows.length;
    const p = Number(page) || 1;
    const s = Number(size) || 10;
    zkyOk(res, { list: rows.slice((p - 1) * s, p * s), total, page: p, size: s });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// POST /api/admin/users
app.post('/api/admin/users', zkyAuth, async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.username) return zkyFail(res, 400, '用户名不能为空');
    const [exist] = await pool.query('SELECT id FROM users WHERE userName = ?', [b.username]);
    if (exist.length) return zkyFail(res, 400, '用户名已存在');
    const newId = 'user_' + Date.now();
    const hashed = zkyHashPassword(b.password || '123456');
    await pool.query('INSERT INTO users (id, userName, avatar, password) VALUES (?, ?, ?, ?)', [newId, b.username, b.avatar || '', hashed]);
    zkyOk(res, null, '新增成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// PUT /api/admin/users/:id
app.put('/api/admin/users/:id', zkyAuth, async (req, res) => {
  try {
    const id = req.params.id;
    const b = req.body || {};
    const [existing] = await pool.query('SELECT id FROM users WHERE id = ?', [id]);
    if (!existing.length) return zkyFail(res, 404, '用户不存在');
    if (b.password) {
      await pool.query(
        'UPDATE users SET userName=?, avatar=?, password=? WHERE id=?',
        [b.username || '', b.avatar || '', zkyHashPassword(b.password), id]
      );
    } else {
      await pool.query(
        'UPDATE users SET userName=?, avatar=? WHERE id=?',
        [b.username || '', b.avatar || '', id]
      );
    }
    zkyOk(res, null, '修改成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// DELETE /api/admin/users/:id
app.delete('/api/admin/users/:id', zkyAuth, async (req, res) => {
  try {
    const id = req.params.id;
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    zkyOk(res, null, '删除成功');
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/admin/categories
app.get('/api/admin/categories', zkyAuth, async (req, res) => {
  try {
    const all = await zkyGetAllNotes();
    const map = {};
    all.forEach(n => { map[n.category] = (map[n.category] || 0) + 1; });
    zkyOk(res, Object.keys(map).map(k => ({ name: k, count: map[k] })));
  } catch (e) { zkyFail(res, 500, e.message); }
});

// GET /api/admin/stat/overview
app.get('/api/admin/stat/overview', zkyAuth, async (req, res) => {
  try {
    const all = await zkyGetAllNotes();
    const [users] = await pool.query('SELECT COUNT(*) AS cnt FROM users');
    const [lives] = await pool.query('SELECT COUNT(*) AS cnt FROM lives');
    const [notifs] = await pool.query('SELECT COUNT(*) AS cnt FROM notifications');
    const totalLikes = all.reduce((s, n) => s + (Number(n.likes) || 0), 0);
    const catMap = {};
    all.forEach(n => { catMap[n.category] = (catMap[n.category] || 0) + 1; });
    zkyOk(res, {
      totalNotes: all.length,
      totalUsers: users[0].cnt,
      totalLives: lives[0].cnt,
      totalLikes,
      categories: Object.keys(catMap).map(k => ({ name: k, count: catMap[k] })),
      notifications: notifs[0].cnt,
    });
  } catch (e) { zkyFail(res, 500, e.message); }
});

// ========== 启动 ==========
async function bootstrap() {
  try {
    await pool.query('SELECT 1');
    console.log('✅ MySQL 连接成功 (xiaohongshu)');
  } catch (e) {
    console.error('❌ MySQL 连接失败:', e.message);
    console.error('   请确认 MySQL 已启动，账号 root/root，数据库 xiaohongshu 已创建');
    console.error('   运行命令: node migrate.js');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log('============================================');
    console.log('  ZhangRed 小红书模仿站 (Express + MySQL)');
    console.log('  预览地址: http://localhost:' + PORT + '/');
    console.log('  数据库: xiaohongshu (root/root)');
    console.log('============================================');
    console.log('  可用接口:');
    console.log('    GET  /api/notes?category=&keyword=');
    console.log('    GET  /api/notes/detail?id=');
    console.log('    GET  /api/search?kw=');
    console.log('    GET  /api/red/notes');
    console.log('    GET  /api/lives?category=');
    console.log('    GET  /api/notifications?group=');
    console.log('    GET  /api/messages');
    console.log('    GET  /api/users');
    console.log('    POST /api/login');
    console.log('    POST /api/register');
    console.log('    POST /api/ai/chat');
    console.log('');
    console.log('    后台管理接口（需 token）:');
    console.log('      GET/POST       /api/admin/notes');
    console.log('      PUT/DELETE     /api/admin/notes/:id');
    console.log('      GET/POST       /api/admin/users');
    console.log('      PUT/DELETE     /api/admin/users/:id');
    console.log('      GET            /api/admin/categories');
    console.log('      GET            /api/admin/stat/overview');
    console.log('============================================');
  });
}

bootstrap();
