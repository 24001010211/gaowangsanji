/*
 * 张凯悦 24001010211
 * 2026-12-03
 * server.js - 静态文件服务器 + RESTful Mock API
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 5500;
const ROOT = __dirname;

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
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ zhang_code: code, zhang_msg: msg, zhang_data: data }));
}

function readJSON(file) {
    try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', file), 'utf-8')); }
    catch (e) { return null; }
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
        const details = readJSON('note-detail.json');
        const base = notes && notes.zhang_data ? notes.zhang_data.list.find(n => n.id === id) : null;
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
        const found = users.find(u => u.userName === body.username && u.password === body.password);
        if (found) {
            return sendJSON(res, 200, '登录成功', { token: 'zhang_token_' + Date.now(), user: found });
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
        const newUser = { id: 'user_' + Date.now(), userName: body.username, avatar: '', password: body.password };
        users.push(newUser);
        try {
            fs.writeFileSync(path.join(ROOT, 'data', 'users.json'), JSON.stringify(raw, null, 2), 'utf-8');
        } catch (e) { console.error('[register] write file error:', e); }
        return sendJSON(res, 200, '注册成功', { token: 'zhang_token_' + Date.now(), user: newUser });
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
    console.log('============================================');
});
