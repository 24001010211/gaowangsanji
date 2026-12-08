/*
 * 张凯悦 24001010211
 * 2026-12-03
 * server.js - 静态文件服务器 + RESTful Mock API
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const PORT = 5500;
const ROOT = __dirname;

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

// ========== 智谱 AI 配置 ==========
const ZHIPU = {
    API_KEY: 'dfbb6147c456481b8061a95c4725efc5.fXqZS5nW7I6zKhQi',
    URL: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    MODEL: 'glm-4-flash'
};

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
    '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject', '.txt': 'text/plain; charset=utf-8'
};

function sendJSON(res, code, msg, data) {
    var httpStatus = (code >= 400 && code < 600) ? code : 200;
    res.writeHead(httpStatus, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ zhang_code: code, zhang_msg: msg, zhang_data: data }));
}

function readJSON(file) {
    try {
        let raw = fs.readFileSync(path.join(ROOT, 'data', file), 'utf-8');
        if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
        return JSON.parse(raw);
    } catch (e) { return null; }
}

function parseQS(qs) {
    const o = {};
    if (!qs) return o;
    qs.split('&').forEach(kv => {
        const [k, v] = kv.split('=');
        if (k) o[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    return o;
}

function readBody(req) {
    return new Promise(resolve => {
        let body = '';
        req.on('data', c => body += c);
        req.on('end', () => {
            try { resolve(body ? JSON.parse(body) : {}); } catch (e) { resolve({}); }
        });
    });
}

// ========== API 路由 ==========
async function handleAPI(req, res, pathname, query) {
    const m = pathname.match(/^\/api\/(.+)$/);
    const route = m ? m[1] : '';
    const method = req.method;

    // GET /api/notes
    if (route === 'notes' && method === 'GET') {
        const raw = readJSON('notes.json');
        let list = raw && raw.zhang_data && raw.zhang_data.list ? raw.zhang_data.list : [];
        if (query.category && query.category !== '推荐') list = list.filter(n => n.category === query.category);
        if (query.keyword) {
            const kw = query.keyword.toLowerCase();
            list = list.filter(n => (n.title || '').toLowerCase().indexOf(kw) !== -1 || (n.author || '').toLowerCase().indexOf(kw) !== -1);
        }
        return sendJSON(res, 200, 'success', { list, total: list.length });
    }

    // GET /api/notes/detail?id=1
    if (route === 'notes/detail' && method === 'GET') {
        const id = Number(query.id);
        const notes = readJSON('notes.json');
        const redNotes = readJSON('red-notes.json');
        const details = readJSON('note-detail.json');
        let base = null;
        if (notes && notes.zhang_data) {
            base = notes.zhang_data.list.find(n => n.id === id) || null;
        }
        if (!base && redNotes && redNotes.zhang_data) {
            base = redNotes.zhang_data.list.find(n => n.id === id) || null;
        }
        const det = details && Array.isArray(details.zhang_data) ? details.zhang_data.find(d => d.id === id) : null;
        if (!base && !det) return sendJSON(res, 404, '笔记不存在', null);
        return sendJSON(res, 200, 'success', Object.assign({}, base || {}, det || {}));
    }

    // GET /api/search?kw=xxx
    if (route === 'search' && method === 'GET') {
        const raw = readJSON('notes.json');
        let list = raw && raw.zhang_data && raw.zhang_data.list ? raw.zhang_data.list : [];
        const kw = (query.kw || query.keyword || '').toLowerCase();
        if (kw) list = list.filter(n => (n.title || '').toLowerCase().indexOf(kw) !== -1 || (n.author || '').toLowerCase().indexOf(kw) !== -1);
        return sendJSON(res, 200, 'success', { list, total: list.length });
    }

    // GET /api/red/notes
    if (route === 'red/notes' && method === 'GET') {
        const raw = readJSON('red-notes.json');
        let list = raw && raw.zhang_data && raw.zhang_data.list ? raw.zhang_data.list : [];
        if (query.category && query.category !== '推荐') list = list.filter(n => n.category === query.category);
        return sendJSON(res, 200, 'success', { list, total: list.length });
    }

    // GET /api/lives
    if (route === 'lives' && method === 'GET') {
        const raw = readJSON('lives.json');
        let list = raw && raw.zhang_data && raw.zhang_data.list ? raw.zhang_data.list : [];
        if (query.category && query.category !== '推荐') list = list.filter(l => l.category === query.category);
        return sendJSON(res, 200, 'success', { list, total: list.length });
    }

    // GET /api/notifications?group=comments
    if (route === 'notifications' && method === 'GET') {
        const raw = readJSON('notifications.json');
        let list = raw && raw.zhang_data && raw.zhang_data.list ? raw.zhang_data.list : [];
        if (query.group) list = list.filter(n => n.group === query.group);
        return sendJSON(res, 200, 'success', { list, total: list.length });
    }

    // GET /api/messages
    if (route === 'messages' && method === 'GET') {
        const raw = readJSON('messages.json');
        return sendJSON(res, 200, 'success', raw ? raw.zhang_data : null);
    }

    // GET /api/users
    if (route === 'users' && method === 'GET') {
        const raw = readJSON('users.json');
        return sendJSON(res, 200, 'success', raw ? raw.zhang_data : null);
    }

    // POST /api/login   body: {username, password}
    if (route === 'login' && method === 'POST') {
        const body = await readBody(req);
        const raw = readJSON('users.json');
        const users = raw && raw.zhang_data && raw.zhang_data.allUsers ? raw.zhang_data.allUsers : [];
        const found = users.find(u => u.userName === body.username);
        if (found && zkyVerifyPassword(body.password, found.password)) {
            const safeUser = { ...found }; delete safeUser.password;
            return sendJSON(res, 200, '登录成功', { token: 'zhang_token_' + Date.now(), user: safeUser });
        }
        return sendJSON(res, 401, '用户名或密码错误', null);
    }

    // POST /api/register   body: {username, password}
    if (route === 'register' && method === 'POST') {
        const body = await readBody(req);
        const raw = readJSON('users.json');
        const users = raw && raw.zhang_data && raw.zhang_data.allUsers ? raw.zhang_data.allUsers : [];
        if (users.find(u => u.userName === body.username)) {
            return sendJSON(res, 400, '用户名已被注册', null);
        }
        const newUser = { id: 'user_' + Date.now(), userName: body.username, avatar: '', password: zkyHashPassword(body.password) };
        users.push(newUser);
        try {
            fs.writeFileSync(path.join(ROOT, 'data', 'users.json'), JSON.stringify(raw, null, 2), 'utf-8');
        } catch (e) { console.error('[register] write file error:', e); }
        const safeUser = { ...newUser }; delete safeUser.password;
        return sendJSON(res, 200, '注册成功', { token: 'zhang_token_' + Date.now(), user: safeUser });
    }

    // ========== 后台管理接口（统一校验 token） ==========
    function zkyVerifyToken(req) {
        const header = req.headers['authorization'] || req.headers['Authorization'] || '';
        const token = header.replace('Bearer ', '');
        return !!token && token.startsWith('zhang_token_');
    }

    function zkyGetAllNotes() {
        const a = readJSON('notes.json') || { zhang_data: { list: [] } };
        const b = readJSON('red-notes.json') || { zhang_data: { list: [] } };
        return [].concat(
            (a.zhang_data && a.zhang_data.list) || [],
            (b.zhang_data && b.zhang_data.list) || []
        );
    }

    function zkySaveNotes(list) {
        const raw = readJSON('notes.json');
        if (raw) {
            raw.zhang_data.list = list.filter(n => String(n.id).length <= 10);
            raw.zhang_data.total = raw.zhang_data.list.length;
            fs.writeFileSync(path.join(ROOT, 'data', 'notes.json'), JSON.stringify(raw, null, 2), 'utf-8');
        }
    }

    function zkySaveRedNotes(list) {
        const raw = readJSON('red-notes.json');
        if (raw) {
            raw.zhang_data.list = list.filter(n => String(n.id).length > 10);
            raw.zhang_data.total = raw.zhang_data.list.length;
            fs.writeFileSync(path.join(ROOT, 'data', 'red-notes.json'), JSON.stringify(raw, null, 2), 'utf-8');
        }
    }

    // GET /api/admin/notes?kw=&page=1&size=10
    if (route === 'admin/notes' && method === 'GET') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        let list = zkyGetAllNotes();
        if (query.kw) {
            const kw = query.kw.toLowerCase();
            list = list.filter(n => {
                if ((n.title || '').toLowerCase().indexOf(kw) !== -1) return true;
                if ((n.author || '').toLowerCase().indexOf(kw) !== -1) return true;
                if ((n.category || '').toLowerCase().indexOf(kw) !== -1) return true;
                if (Array.isArray(n.tags) && n.tags.some(t => (t || '').toLowerCase().indexOf(kw) !== -1)) return true;
                return false;
            });
        }
        const total = list.length;
        const page = Number(query.page) || 1;
        const size = Number(query.size) || 10;
        const start = (page - 1) * size;
        const paged = list.slice(start, start + size);
        return sendJSON(res, 200, 'success', { list: paged, total, page, size });
    }

    // POST /api/admin/notes   body: {title,cover,author,likes,category}
    if (route === 'admin/notes' && method === 'POST') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const body = await readBody(req);
        const raw = readJSON('notes.json');
        raw.zhang_data.list.push({
            id: Date.now(),
            title: body.title || '无标题',
            cover: body.cover || '',
            author: body.author || '匿名',
            authorAvatar: '',
            likes: Number(body.likes) || 0,
            category: body.category || '推荐',
            tags: body.tags ? body.tags.split(',').map(t => t.trim()) : []
        });
        raw.zhang_data.total = raw.zhang_data.list.length;
        fs.writeFileSync(path.join(ROOT, 'data', 'notes.json'), JSON.stringify(raw, null, 2), 'utf-8');
        return sendJSON(res, 200, '新增成功', null);
    }

    // PUT /api/admin/notes/:id   body: {...}
    const mNote = route.match(/^admin\/notes\/(\d+)$/);
    if (mNote && method === 'PUT') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const body = await readBody(req);
        const id = Number(mNote[1]);
        const all = zkyGetAllNotes();
        const idx = all.findIndex(n => n.id === id);
        if (idx < 0) return sendJSON(res, 404, '笔记不存在', null);
        Object.assign(all[idx], body);
        zkySaveNotes(all);
        zkySaveRedNotes(all);
        return sendJSON(res, 200, '修改成功', null);
    }

    // DELETE /api/admin/notes/:id
    if (mNote && method === 'DELETE') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const id = Number(mNote[1]);
        const all = zkyGetAllNotes();
        const remaining = all.filter(n => n.id !== id);
        zkySaveNotes(remaining);
        zkySaveRedNotes(remaining);
        return sendJSON(res, 200, '删除成功', null);
    }

    // GET /api/admin/users?kw=&page=1&size=10
    if (route === 'admin/users' && method === 'GET') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const raw = readJSON('users.json');
        let list = raw && raw.zhang_data && raw.zhang_data.allUsers ? raw.zhang_data.allUsers : [];
        if (query.kw) {
            const kw = query.kw.toLowerCase();
            list = list.filter(u => (u.userName || '').toLowerCase().indexOf(kw) !== -1);
        }
        const total = list.length;
        const page = Number(query.page) || 1;
        const size = Number(query.size) || 10;
        return sendJSON(res, 200, 'success', { list: list.slice((page - 1) * size, page * size), total, page, size });
    }

    // POST /api/admin/users
    if (route === 'admin/users' && method === 'POST') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const body = await readBody(req);
        const raw = readJSON('users.json');
        if (raw.zhang_data.allUsers.find(u => u.userName === body.username)) return sendJSON(res, 400, '用户名已存在', null);
        const newUser = { id: 'user_' + Date.now(), userName: body.username, avatar: body.avatar || '', password: zkyHashPassword(body.password || '123456') };
        raw.zhang_data.allUsers.push(newUser);
        fs.writeFileSync(path.join(ROOT, 'data', 'users.json'), JSON.stringify(raw, null, 2), 'utf-8');
        return sendJSON(res, 200, '新增成功', null);
    }

    // PUT /api/admin/users/:id
    const mUser = route.match(/^admin\/users\/(.+)$/);
    if (mUser && method === 'PUT') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const body = await readBody(req);
        const id = mUser[1];
        const raw = readJSON('users.json');
        const idx = raw.zhang_data.allUsers.findIndex(u => u.id === id);
        if (idx < 0) return sendJSON(res, 404, '用户不存在', null);
        Object.assign(raw.zhang_data.allUsers[idx], body);
        fs.writeFileSync(path.join(ROOT, 'data', 'users.json'), JSON.stringify(raw, null, 2), 'utf-8');
        return sendJSON(res, 200, '修改成功', null);
    }

    // DELETE /api/admin/users/:id
    if (mUser && method === 'DELETE') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const id = mUser[1];
        const raw = readJSON('users.json');
        raw.zhang_data.allUsers = raw.zhang_data.allUsers.filter(u => u.id !== id);
        fs.writeFileSync(path.join(ROOT, 'data', 'users.json'), JSON.stringify(raw, null, 2), 'utf-8');
        return sendJSON(res, 200, '删除成功', null);
    }

    // GET /api/admin/categories
    if (route === 'admin/categories' && method === 'GET') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const list = zkyGetAllNotes();
        const map = {};
        list.forEach(n => { map[n.category] = (map[n.category] || 0) + 1; });
        return sendJSON(res, 200, 'success', Object.keys(map).map(k => ({ name: k, count: map[k] })));
    }

    // GET /api/admin/stat/overview
    if (route === 'admin/stat/overview' && method === 'GET') {
        if (!zkyVerifyToken(req)) return sendJSON(res, 401, '未登录', null);
        const notes = readJSON('notes.json');
        const redNotes = readJSON('red-notes.json');
        const users = readJSON('users.json');
        const lives = readJSON('lives.json');
        const notifications = readJSON('notifications.json');
        const nList = notes && notes.zhang_data && notes.zhang_data.list ? notes.zhang_data.list : [];
        const rList = redNotes && redNotes.zhang_data && redNotes.zhang_data.list ? redNotes.zhang_data.list : [];
        const uList = users && users.zhang_data && users.zhang_data.allUsers ? users.zhang_data.allUsers : [];
        const lList = lives && lives.zhang_data && lives.zhang_data.list ? lives.zhang_data.list : [];
        const allNotes = [].concat(nList, rList);
        const totalLikes = allNotes.reduce((s, n) => s + (Number(n.likes) || 0), 0);
        const catMap = {};
        allNotes.forEach(n => { catMap[n.category] = (catMap[n.category] || 0) + 1; });
        const categories = Object.keys(catMap).map(k => ({ name: k, count: catMap[k] }));
        return sendJSON(res, 200, 'success', {
            totalNotes: allNotes.length,
            totalUsers: uList.length,
            totalLives: lList.length,
            totalLikes,
            categories,
            notifications: notifications && notifications.zhang_data ? notifications.zhang_data.list.length : 0
        });
    }

    // POST /api/ai/chat  -- 转发到智谱 AI
    if (route === 'ai/chat' && method === 'POST') {
        const body = await readBody(req);
        const userMsg = body.message || body.prompt || '';
        const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
        if (!userMsg) return sendJSON(res, 400, '消息不能为空', null);

        const messages = [
            { role: 'system', content: '你是"点点"，一个友善活泼的小红书 AI 助手。你擅长穿搭建议、美妆推荐、美食探店、生活攻略、学习笔记等内容。回答要简洁有趣，适当使用 emoji，符合小红书风格。' }
        ];
        history.forEach(m => {
            if (m && m.role && m.content) messages.push({ role: m.role, content: String(m.content) });
        });
        messages.push({ role: 'user', content: String(userMsg) });

        try {
            const resp = await fetch(ZHIPU.URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + ZHIPU.API_KEY
                },
                body: JSON.stringify({
                    model: ZHIPU.MODEL,
                    messages,
                    temperature: 0.7
                })
            });
            if (!resp.ok) {
                const errText = await resp.text();
                console.error('[ZhipuAI] HTTP', resp.status, errText);
                return sendJSON(res, 502, '智谱AI接口错误：' + resp.status, null);
            }
            const data = await resp.json();
            const answer = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
            return sendJSON(res, 200, 'success', { reply: answer.trim() });
        } catch (err) {
            console.error('[ZhipuAI] Error:', err.message);
            return sendJSON(res, 500, 'AI服务暂时不可用：' + err.message, null);
        }
    }

    // 未匹配
    return sendJSON(res, 404, '接口不存在 /api/' + route, null);
}

// ========== 静态文件服务 ==========
function serveStatic(req, res, urlPath) {
    if (urlPath === '/') urlPath = '/index.html';
    const filePath = path.join(ROOT, urlPath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found: ' + urlPath);
            return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        fs.createReadStream(filePath).pipe(res);
    });
}

// ========== 入口 ==========
const server = http.createServer(async (req, res) => {
    const [pathname, qs] = req.url.split('?');
    const query = parseQS(qs);
    const decodedPath = decodeURIComponent(pathname);

    if (decodedPath.startsWith('/api/')) {
        await handleAPI(req, res, decodedPath, query);
    } else {
        serveStatic(req, res, decodedPath);
    }
});

server.listen(PORT, () => {
    console.log('============================================');
    console.log('  ZhangRed 小红书模仿站 启动成功！');
    console.log('  预览地址: http://localhost:' + PORT + '/');
    console.log('  API 前缀: http://localhost:' + PORT + '/api/');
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
