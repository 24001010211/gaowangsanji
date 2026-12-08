/*
 * 张凯悦 24001010211
 * 2026-12-03
 * admin.js - 后台管理系统（仪表盘 + 笔记/用户/分类增删改查）
 */

    window.onerror = function (msg, url, line, col, err) {
        console.error('[AdminError]', msg, url, line, col, err);
        var box = document.getElementById('admin-content');
        if (box) {
            box.innerHTML = '<div style="padding:40px;color:#ef4444;font-family:monospace"><h3>⚠️ 后台脚本出错</h3><pre style="margin-top:12px;white-space:pre-wrap">' + String(msg) + '\n行 ' + line + '</pre></div>';
        }
        return false;
    };

    (function () {
        'use strict';

        var API = '/api';
    var TOKEN_KEY = 'zhang_token';
    var USER_KEY = 'zhang_currentUser';
    var PAGE_SIZE = 5;

    function zkyGetToken() { return localStorage.getItem(TOKEN_KEY) || ''; }
    function zkyGetUser() {
        try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); }
        catch (e) { return null; }
    }

    function zkyFetch(url, options) {
        var opts = options || {};
        opts.headers = Object.assign({
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + zkyGetToken()
        }, opts.headers || {});
        if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);
        return fetch(API + url, opts).then(function (res) { return res.json(); });
    }

    function zkyToast(msg, type) {
        var icons = { success: '✅', error: '❌', info: 'ℹ️' };
        var el = document.createElement('div');
        el.className = 'admin-toast ' + (type || 'info');
        el.textContent = (icons[type] || icons.info) + ' ' + msg;
        document.body.appendChild(el);
        setTimeout(function () { el.style.opacity = '0'; el.style.transform = 'translate(-50%,-10px) scale(.95)'; el.style.transition = '.3s'; setTimeout(function () { el.remove(); }, 300); }, 2000);
    }

    function zkyModal(title, bodyHTML, onConfirm) {
        var mask = document.createElement('div');
        mask.className = 'admin-modal-mask';
        mask.innerHTML =
            '<div class="admin-modal">' +
            '<div class="admin-modal-header"><span class="admin-modal-title">' + title + '</span>' +
            '<button class="admin-modal-close">✕</button></div>' +
            '<div class="admin-modal-body">' + bodyHTML + '</div>' +
            '<div class="admin-modal-footer">' +
            '<button class="admin-btn admin-btn-default zky-m-cancel">取消</button>' +
            '<button class="admin-btn admin-btn-primary zky-m-ok">确定</button>' +
            '</div></div>';
        document.body.appendChild(mask);
        mask.querySelector('.admin-modal-close').onclick = function () { mask.remove(); };
        mask.querySelector('.zky-m-cancel').onclick = function () { mask.remove(); };
        mask.querySelector('.zky-m-ok').onclick = function () {
            var result = onConfirm && onConfirm(mask);
            if (result !== false) mask.remove();
        };
        return mask;
    }

    function zkyConfirm(title, desc, onOk) {
        var mask = document.createElement('div');
        mask.className = 'admin-modal-mask';
        mask.innerHTML =
            '<div class="admin-confirm-modal">' +
            '<div class="admin-confirm-icon">⚠️</div>' +
            '<div class="admin-confirm-title">' + title + '</div>' +
            '<div class="admin-confirm-desc">' + desc + '</div>' +
            '<div class="admin-confirm-footer">' +
            '<button class="zky-cancel">取消</button>' +
            '<button class="ok zky-ok">确认删除</button>' +
            '</div></div>';
        document.body.appendChild(mask);
        mask.querySelector('.zky-cancel').onclick = function () { mask.remove(); };
        mask.querySelector('.zky-ok').onclick = function () {
            mask.remove();
            onOk && onOk();
        };
    }

    // ========== 登录 ==========
    function zkyShowLogin() {
        document.body.classList.remove('admin-app');
        var app = document.getElementById('adminApp');
        app.innerHTML =
            '<div class="admin-login-wrap">' +
            '<div class="admin-login-box">' +
            '<div class="admin-login-brand">' +
            '<div class="brand-icon">Z</div>' +
            '<div class="brand-title">ZhangRed Admin</div>' +
            '<div class="brand-sub">小红书模仿站 · 后台管理系统</div>' +
            '</div>' +
            '<input type="text" id="zkyAdminUser" placeholder="管理员账号" value="Louis">' +
            '<input type="password" id="zkyAdminPwd" placeholder="登录密码" value="zhang123">' +
            '<button id="zkyAdminLoginBtn">登 录</button>' +
            '<a href="../index.html" class="admin-login-link">← 返回前台首页</a>' +
            '</div></div>';
        document.getElementById('zkyAdminLoginBtn').onclick = zkyDoLogin;
        document.getElementById('zkyAdminPwd').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') zkyDoLogin();
        });
    }

    function zkyDoLogin() {
        var u = document.getElementById('zkyAdminUser').value.trim();
        var p = document.getElementById('zkyAdminPwd').value.trim();
        if (!u || !p) { zkyToast('请输入账号和密码', 'error'); return; }
        fetch(API + '/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: u, password: p })
        }).then(function (r) { return r.json(); }).then(function (res) {
            if (res.zhang_code === 200) {
                localStorage.setItem(TOKEN_KEY, res.zhang_data.token);
                localStorage.setItem(USER_KEY, JSON.stringify(res.zhang_data.user));
                zkyToast('登录成功，欢迎回来 ' + (res.zhang_data.user.userName || ''), 'success');
                setTimeout(zkyShowApp, 400);
            } else {
                zkyToast(res.zhang_msg || '登录失败', 'error');
            }
        });
    }

    // ========== 主框架 ==========
    var charts = {};
    var currentView = 'dashboard';
    var titleMap = {
        dashboard: { label: '仪表盘', parent: '首页' },
        notes: { label: '笔记管理', parent: '内容管理' },
        users: { label: '用户管理', parent: '系统管理' },
        categories: { label: '分类管理', parent: '内容管理' }
    };

    function zkyShowApp() {
        document.body.classList.add('admin-app');
        var user = zkyGetUser() || { userName: 'Guest' };
        var avatarLetter = (user.userName || 'G').charAt(0).toUpperCase();
        var app = document.getElementById('adminApp');
        app.innerHTML =
            '<div class="admin-sidebar">' +
            '<div class="admin-sidebar-logo">' +
            '<div class="logo-icon">Z</div>' +
            '<div><div class="logo-text">ZhangRed</div><div class="logo-sub">Admin Console</div></div>' +
            '</div>' +
            '<div class="admin-menu">' +
            '<div class="admin-menu-group-label">概览</div>' +
            '<div class="admin-menu-item active" data-view="dashboard"><span class="admin-menu-icon">📈</span>仪表盘总览</div>' +
            '<div class="admin-menu-group-label">内容管理</div>' +
            '<div class="admin-menu-item" data-view="notes"><span class="admin-menu-icon">📝</span>笔记管理</div>' +
            '<div class="admin-menu-item" data-view="categories"><span class="admin-menu-icon">🏷️</span>分类管理</div>' +
            '<div class="admin-menu-group-label">系统</div>' +
            '<div class="admin-menu-item" data-view="users"><span class="admin-menu-icon">👥</span>用户管理</div>' +
            '</div>' +
            '<div class="admin-sidebar-footer">' +
            '<div class="admin-user-mini">' +
            '<div class="u-avatar">' + avatarLetter + '</div>' +
            '<div class="u-info"><div class="u-name">' + (user.userName || 'Guest') + '</div><div class="u-role">超级管理员</div></div>' +
            '</div>' +
            '<button class="admin-logout-btn" id="zkyAdminLogout">退出登录</button>' +
            '</div></div>' +
            '<div class="admin-main">' +
            '<div class="admin-header">' +
            '<div class="admin-header-left"><div class="admin-breadcrumb" id="zkyBreadcrumb"></div></div>' +
            '<div class="admin-header-right">' +
            '<div class="admin-header-search"><input placeholder="全局搜索..."></div>' +
            '<button class="admin-header-icon-btn" title="通知">🔔<span class="dot"></span></button>' +
            '<button class="admin-header-icon-btn" title="帮助">❓</button>' +
            '<div class="admin-header-avatar" title="' + (user.userName || '') + '">' + avatarLetter + '</div>' +
            '</div></div>' +
            '<div class="admin-content" id="zkyAdminContent"></div>' +
            '</div>';

        document.querySelectorAll('.admin-menu-item').forEach(function (el) {
            el.onclick = function () {
                document.querySelectorAll('.admin-menu-item').forEach(function (x) { x.classList.remove('active'); });
                el.classList.add('active');
                currentView = el.dataset.view;
                zkyRoute(currentView);
            };
        });
        document.getElementById('zkyAdminLogout').onclick = function () {
            zkyConfirm('退出登录', '确定要退出当前登录账号吗？', function () {
                localStorage.removeItem(TOKEN_KEY);
                localStorage.removeItem(USER_KEY);
                zkyToast('已安全退出', 'success');
                setTimeout(zkyShowLogin, 300);
            });
        };
        zkyRoute('dashboard');
    }

    function zkyRoute(view) {
        var t = titleMap[view] || { label: view, parent: '' };
        document.getElementById('zkyBreadcrumb').innerHTML =
            '<span>' + t.parent + '</span><span class="bc-sep">/</span><span class="bc-cur">' + t.label + '</span>';

        var c = document.getElementById('zkyAdminContent');
        Object.keys(charts).forEach(function (k) { try { charts[k].dispose(); } catch (e) {} });
        charts = {};

        if (view === 'dashboard') zkyRenderDashboard(c);
        else if (view === 'notes') zkyRenderNotes(c);
        else if (view === 'users') zkyRenderUsers(c);
        else if (view === 'categories') zkyRenderCategories(c);
    }

    // ========== 分类 tag 颜色 ==========
    function zkyCatTag(cat) {
        var m = {
            '穿搭': 't-cat-pink', '美食': 't-cat-green', '职场': 't-cat-blue',
            '数码': 't-cat-purple', '情感': 't-cat', '生活': 't-cat-gray', '推荐': 't-cat-pink',
            '彩妆': 't-cat-pink', '影视': 't-cat-blue'
        };
        return '<span class="admin-tag ' + (m[cat] || 't-cat-gray') + '">' + (cat || '-') + '</span>';
    }

    // ========== 仪表盘 ==========
    function zkyRenderDashboard(c) {
        c.innerHTML =
            '<div class="admin-stat-cards">' +
            '<div class="admin-stat-card"><div class="sc-top"><h4>笔记总数</h4><div class="sc-icon ic1">📝</div></div><div class="val" id="zkyStatNotes">-</div><div class="sc-foot">较昨日 +0</div></div>' +
            '<div class="admin-stat-card"><div class="sc-top"><h4>用户总数</h4><div class="sc-icon ic2">👥</div></div><div class="val" id="zkyStatUsers">-</div><div class="sc-foot">活跃用户占比 85%</div></div>' +
            '<div class="admin-stat-card"><div class="sc-top"><h4>直播总数</h4><div class="sc-icon ic3">🎬</div></div><div class="val" id="zkyStatLives">-</div><div class="sc-foot">正在直播中</div></div>' +
            '<div class="admin-stat-card"><div class="sc-top"><h4>总点赞数</h4><div class="sc-icon ic4">❤️</div></div><div class="val" id="zkyStatLikes">-</div><div class="sc-foot">累计全平台</div></div>' +
            '</div>' +
            '<div class="admin-chart-row">' +
            '<div class="admin-chart-box"><div class="admin-chart-title">各分类笔记数量分布</div><div class="admin-chart-sub">柱状图展示当前各分类下的笔记总数</div><div class="admin-chart" id="zkyChartCat"></div></div>' +
            '<div class="admin-chart-box"><div class="admin-chart-title">分类占比分析</div><div class="admin-chart-sub">环形饼图直观对比各分类份额</div><div class="admin-chart" id="zkyChartPie"></div></div>' +
            '</div>' +
            '<div class="admin-quick-row">' +
            '<div class="admin-quick-card" data-go="notes"><div class="q-icon" style="background:#fef3c7">📝</div><div class="q-info"><div class="q-title">管理笔记</div><div class="q-desc">查看/编辑/删除所有笔记</div></div></div>' +
            '<div class="admin-quick-card" data-go="categories"><div class="q-icon" style="background:#dbeafe">🏷️</div><div class="q-info"><div class="q-title">分类统计</div><div class="q-desc">实时分类数据一目了然</div></div></div>' +
            '<div class="admin-quick-card" data-go="users"><div class="q-icon" style="background:#fce7f3">👥</div><div class="q-info"><div class="q-title">用户管理</div><div class="q-desc">管理注册用户账号</div></div></div>' +
            '<div class="admin-quick-card" onclick="window.open(\'../index.html\',\'_blank\')"><div class="q-icon" style="background:#d1fae5">🏠</div><div class="q-info"><div class="q-title">前台首页</div><div class="q-desc">在新窗口打开前台</div></div></div>' +
            '</div>' +
            '<div class="admin-dash-bottom">' +
            '<div class="admin-panel"><div class="admin-panel-header"><div class="admin-panel-title">最近笔记</div><div class="admin-panel-tools"><button class="admin-btn admin-btn-default admin-btn-sm" data-go="notes">查看全部 →</button></div></div><div style="padding:12px 24px"><ul class="admin-recent-list" id="zkyRecentList"></ul></div></div>' +
            '<div class="admin-panel"><div class="admin-panel-header"><div class="admin-panel-title">🔥 热门笔记 Top 5</div><div class="admin-panel-tools"><span style="font-size:12px;color:#9ca3af">按点赞数排行</span></div></div><div style="padding:12px 24px"><ul class="admin-top-list" id="zkyTopList"></ul></div></div>' +
            '</div>';

        c.querySelectorAll('.admin-quick-card[data-go]').forEach(function (el) {
            el.onclick = function () {
                var view = el.dataset.go;
                document.querySelectorAll('.admin-menu-item').forEach(function (x) { x.classList.toggle('active', x.dataset.view === view); });
                zkyRoute(view);
            };
        });
        c.querySelector('[data-go="notes"]') && (c.querySelector('[data-go="notes"]').onclick = function () {
            document.querySelectorAll('.admin-menu-item').forEach(function (x) { x.classList.toggle('active', x.dataset.view === 'notes'); });
            zkyRoute('notes');
        });

        var allNotes = [];
        zkyFetch('/admin/notes?page=1&size=200').then(function (res) {
            if (res.zhang_code === 200) allNotes = res.zhang_data.list || [];
            zkyRenderRecentTop(allNotes);
        });

        zkyFetch('/admin/stat/overview').then(function (res) {
            if (res.zhang_code !== 200) { zkyToast(res.zhang_msg, 'error'); return; }
            var d = res.zhang_data;
            document.getElementById('zkyStatNotes').textContent = d.totalNotes;
            document.getElementById('zkyStatUsers').textContent = d.totalUsers;
            document.getElementById('zkyStatLives').textContent = d.totalLives;
            document.getElementById('zkyStatLikes').textContent = d.totalLikes;

            var cats = d.categories || [];
            if (typeof echarts !== 'undefined' && cats.length) {
                charts.cat = echarts.init(document.getElementById('zkyChartCat'));
                charts.cat.setOption({
                    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                    grid: { left: 50, right: 20, top: 30, bottom: 40 },
                    xAxis: { type: 'category', data: cats.map(function (c) { return c.name; }), axisLabel: { fontSize: 12, color: '#6b7280' }, axisLine: { lineStyle: { color: '#e5e7eb' } } },
                    yAxis: { type: 'value', axisLabel: { color: '#6b7280' }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
                    series: [{
                        type: 'bar',
                        data: cats.map(function (c) { return c.count; }),
                        itemStyle: {
                            borderRadius: [6, 6, 0, 0],
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#ff2442' },
                                { offset: 1, color: '#ff6b80' }
                            ])
                        },
                        barWidth: 40
                    }]
                });
                charts.pie = echarts.init(document.getElementById('zkyChartPie'));
                charts.pie.setOption({
                    tooltip: { trigger: 'item', formatter: '{b}: {c} 条 ({d}%)' },
                    legend: { bottom: 0, textStyle: { color: '#6b7280' } },
                    color: ['#ff2442', '#ff6b80', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'],
                    series: [{
                        type: 'pie',
                        radius: ['40%', '65%'],
                        center: ['50%', '45%'],
                        avoidLabelOverlap: false,
                        label: { show: true, formatter: '{d}%', color: '#374151', fontSize: 12 },
                        labelLine: { show: true },
                        emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
                        data: cats.map(function (c) { return { name: c.name, value: c.count }; })
                    }]
                });
                window.addEventListener('resize', function () {
                    Object.keys(charts).forEach(function (k) { charts[k] && charts[k].resize(); });
                });
            }
        });
    }

    function zkyRenderRecentTop(list) {
        var recentEl = document.getElementById('zkyRecentList');
        var topEl = document.getElementById('zkyTopList');
        if (!recentEl || !topEl) return;
        if (!list.length) {
            recentEl.innerHTML = '<li style="text-align:center;padding:30px;color:#9ca3af">📭 暂无笔记</li>';
            topEl.innerHTML = '<li style="text-align:center;padding:30px;color:#9ca3af">📭 暂无数据</li>';
            return;
        }
        var recent = list.slice(-8).reverse();
        recentEl.innerHTML = recent.map(function (n) {
            var thumb = n.cover ? '<img class="admin-recent-thumb" src="' + n.cover + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'"><div class="admin-recent-thumb" style="display:none">📄</div>' : '<div class="admin-recent-thumb">📄</div>';
            return '<li class="admin-recent-item">' + thumb +
                '<div class="admin-recent-info"><div class="admin-recent-title" title="' + (n.title || '').replace(/"/g, '&quot;') + '">' + (n.title || '-') + '</div>' +
                '<div class="admin-recent-meta"><span>👤 ' + (n.author || '-') + '</span>' + zkyCatTag(n.category) + '</div></div>' +
                '<div class="admin-recent-likes">❤️ ' + (n.likes || 0) + '</div></li>';
        }).join('');

        var top = list.slice().sort(function (a, b) { return (b.likes || 0) - (a.likes || 0); }).slice(0, 5);
        topEl.innerHTML = top.map(function (n, i) {
            return '<li class="admin-top-item"><div class="admin-top-rank r' + (i + 1) + '">' + (i + 1) + '</div>' +
                '<div class="admin-top-info"><div class="admin-top-title" title="' + (n.title || '').replace(/"/g, '&quot;') + '">' + (n.title || '-') + '</div>' +
                '<div class="admin-recent-meta"><span>👤 ' + (n.author || '-') + '</span></div></div>' +
                '<div class="admin-top-likes">❤️ ' + (n.likes || 0) + '</div></li>';
        }).join('');
    }

    // ========== 笔记管理 ==========
    var notesState = { kw: '', page: 1 };

    function zkyRenderNotes(c) {
        c.innerHTML =
            '<div class="admin-panel">' +
            '<div class="admin-panel-header">' +
            '<div class="admin-panel-title">笔记管理</div>' +
            '<div class="admin-panel-tools">' +
            '<input class="admin-search" id="zkyNoteKw" placeholder="🔍 搜索标题/作者/分类...">' +
            '<button class="admin-btn admin-btn-primary" id="zkyNoteAdd">+ 新增笔记</button>' +
            '</div></div>' +
            '<table class="admin-table" id="zkyNoteTable">' +
            '<thead><tr><th>ID</th><th>封面</th><th>标题</th><th>作者</th><th>分类</th><th>点赞</th><th style="text-align:right">操作</th></tr></thead>' +
            '<tbody></tbody></table>' +
            '<div class="admin-pagination" id="zkyNotePage"></div>' +
            '</div>';
        document.getElementById('zkyNoteAdd').onclick = zkyNoteAdd;
        document.getElementById('zkyNoteKw').oninput = function () { notesState.kw = this.value.trim(); notesState.page = 1; zkyLoadNotes(); };
        zkyLoadNotes();
    }

    function zkyLoadNotes() {
        var tbody = document.querySelector('#zkyNoteTable tbody');
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:#9ca3af">⏳ 加载中...</td></tr>';
        var url = '/admin/notes?page=' + notesState.page + '&size=' + PAGE_SIZE;
        if (notesState.kw) url += '&kw=' + encodeURIComponent(notesState.kw);
        zkyFetch(url).then(function (res) {
            if (res.zhang_code !== 200) {
                if (res.zhang_code === 401) { localStorage.removeItem(TOKEN_KEY); zkyShowLogin(); }
                else zkyToast(res.zhang_msg, 'error');
                return;
            }
            var d = res.zhang_data;
            if (!d.list.length) {
                tbody.innerHTML = '<tr><td colspan="7"><div class="admin-empty"><div class="emoji">📭</div><div class="txt">暂无笔记数据</div></div></td></tr>';
            } else {
                tbody.innerHTML = d.list.map(function (n) {
                    return '<tr>' +
                        '<td style="color:#9ca3af;font-family:monospace;font-size:12px">#' + n.id + '</td>' +
                        '<td>' + (n.cover ? '<img class="admin-table-thumb" src="' + n.cover + '" onerror="this.style.display=\'none\'">' : '<div style="width:52px;height:52px;border-radius:10px;background:#f3f4f6;display:flex;align-items:center;justify-content:center;color:#9ca3af;font-size:20px">📄</div>') + '</td>' +
                        '<td class="admin-table-title-cell" title="' + (n.title || '').replace(/"/g, '&quot;') + '">' + (n.title || '-') + '</td>' +
                        '<td><div class="admin-user-cell"><div class="ua">' + ((n.author || '?').charAt(0)) + '</div><span>' + (n.author || '-') + '</span></div></td>' +
                        '<td>' + zkyCatTag(n.category) + '</td>' +
                        '<td><span style="color:#ff2442;font-weight:600">❤️ ' + (n.likes || 0) + '</span></td>' +
                        '<td style="text-align:right"><div class="admin-table-actions" style="justify-content:flex-end">' +
                        '<button class="admin-btn admin-btn-default admin-btn-sm" data-act="edit" data-id="' + n.id + '">✏️ 编辑</button>' +
                        '<button class="admin-btn admin-btn-danger admin-btn-sm" data-act="del" data-id="' + n.id + '">🗑 删除</button>' +
                        '</div></td></tr>';
                }).join('');
            }
            zkyRenderPage('zkyNotePage', d.total, d.page, d.size, notesState, zkyLoadNotes);
            tbody.querySelectorAll('[data-act="edit"]').forEach(function (b) { b.onclick = function () { zkyNoteEdit(Number(b.dataset.id)); }; });
            tbody.querySelectorAll('[data-act="del"]').forEach(function (b) { b.onclick = function () { zkyNoteDel(Number(b.dataset.id)); }; });
        });
    }

    function zkyRenderPage(elId, total, cur, size, state, reloadFn) {
        var pages = Math.ceil(total / size) || 1;
        var el = document.getElementById(elId);
        if (!el) return;
        var html = '<span class="info">共 <b>' + total + '</b> 条记录</span><div class="btns">';
        html += '<button' + (cur <= 1 ? ' disabled' : '') + ' data-pg="' + (cur - 1) + '">‹</button>';
        var startP = Math.max(1, cur - 2), endP = Math.min(pages, startP + 4);
        if (startP > 1) { html += '<button data-pg="1">1</button>'; if (startP > 2) html += '<button disabled>...</button>'; }
        for (var i = startP; i <= endP; i++) html += '<button class="' + (i === cur ? 'active' : '') + '" data-pg="' + i + '">' + i + '</button>';
        if (endP < pages) { if (endP < pages - 1) html += '<button disabled>...</button>'; html += '<button data-pg="' + pages + '">' + pages + '</button>'; }
        html += '<button' + (cur >= pages ? ' disabled' : '') + ' data-pg="' + (cur + 1) + '">›</button></div>';
        el.innerHTML = html;
        el.querySelectorAll('button[data-pg]').forEach(function (b) { b.onclick = function () { state.page = Number(b.dataset.pg); reloadFn(); }; });
    }

    function zkyNoteAdd() {
        zkyModal('📝 新增笔记',
            '<div class="admin-form-row"><label>标题 *</label><input id="zfTitle" placeholder="请输入笔记标题"></div>' +
            '<div class="admin-form-row"><label>封面图 URL</label><input id="zfCover" placeholder="留空则显示默认图标"></div>' +
            '<div class="admin-form-row"><label>作者</label><input id="zfAuthor" value="Admin"></div>' +
            '<div class="admin-form-row"><label>分类</label><select id="zfCat"><option>推荐</option><option>穿搭</option><option>美食</option><option>职场</option><option>数码</option><option>情感</option><option>生活</option><option>彩妆</option><option>影视</option></select></div>' +
            '<div class="admin-form-row"><label>点赞数</label><input id="zfLikes" type="number" value="0"></div>' +
            '<div class="admin-form-row"><label>标签（逗号分隔）</label><input id="zfTags" placeholder="例如：穿搭,秋冬,OOTD"></div>',
            function () {
                var body = {
                    title: document.getElementById('zfTitle').value.trim(),
                    cover: document.getElementById('zfCover').value.trim(),
                    author: document.getElementById('zfAuthor').value.trim() || '匿名',
                    category: document.getElementById('zfCat').value,
                    likes: Number(document.getElementById('zfLikes').value) || 0,
                    tags: document.getElementById('zfTags').value.trim()
                };
                if (!body.title) { zkyToast('请填写标题', 'error'); return false; }
                zkyFetch('/admin/notes', { method: 'POST', body: body }).then(function (res) {
                    if (res.zhang_code === 200) { zkyToast('✨ 新增成功', 'success'); zkyLoadNotes(); }
                    else zkyToast(res.zhang_msg, 'error');
                });
            }
        );
    }

    function zkyNoteEdit(id) {
        zkyFetch('/notes/detail?id=' + id).then(function (res) {
            var d = res.zhang_data;
            if (!d || !d.id) { zkyToast('笔记不存在', 'error'); return; }
            zkyModal('✏️ 编辑笔记 #' + id,
                '<div class="admin-form-row"><label>标题</label><input id="zeTitle" value="' + (d.title || '').replace(/"/g, '&quot;') + '"></div>' +
                '<div class="admin-form-row"><label>封面 URL</label><input id="zeCover" value="' + (d.cover || '').replace(/"/g, '&quot;') + '"></div>' +
                '<div class="admin-form-row"><label>作者</label><input id="zeAuthor" value="' + (d.author || '').replace(/"/g, '&quot;') + '"></div>' +
                '<div class="admin-form-row"><label>分类</label><select id="zeCat">' +
                ['推荐', '穿搭', '美食', '职场', '数码', '情感', '生活', '彩妆', '影视'].map(function (c) {
                    return '<option' + (c === d.category ? ' selected' : '') + '>' + c + '</option>';
                }).join('') + '</select></div>' +
                '<div class="admin-form-row"><label>点赞数</label><input id="zeLikes" type="number" value="' + (d.likes || 0) + '"></div>',
                function () {
                    zkyFetch('/admin/notes/' + id, {
                        method: 'PUT',
                        body: {
                            title: document.getElementById('zeTitle').value.trim(),
                            cover: document.getElementById('zeCover').value.trim(),
                            author: document.getElementById('zeAuthor').value.trim(),
                            category: document.getElementById('zeCat').value,
                            likes: Number(document.getElementById('zeLikes').value)
                        }
                    }).then(function (res) {
                        if (res.zhang_code === 200) { zkyToast('✅ 修改已保存', 'success'); zkyLoadNotes(); }
                        else zkyToast(res.zhang_msg, 'error');
                    });
                }
            );
        });
    }

    function zkyNoteDel(id) {
        zkyConfirm('删除笔记', '确定要删除这条笔记吗？此操作不可撤销。', function () {
            zkyFetch('/admin/notes/' + id, { method: 'DELETE' }).then(function (res) {
                if (res.zhang_code === 200) { zkyToast('🗑 已删除', 'success'); zkyLoadNotes(); }
                else zkyToast(res.zhang_msg, 'error');
            });
        });
    }

    // ========== 用户管理 ==========
    var usersState = { kw: '', page: 1 };

    function zkyRenderUsers(c) {
        c.innerHTML =
            '<div class="admin-panel">' +
            '<div class="admin-panel-header">' +
            '<div class="admin-panel-title">用户管理</div>' +
            '<div class="admin-panel-tools">' +
            '<input class="admin-search" id="zkyUserKw" placeholder="🔍 搜索用户名...">' +
            '<button class="admin-btn admin-btn-primary" id="zkyUserAdd">+ 新增用户</button>' +
            '</div></div>' +
            '<table class="admin-table" id="zkyUserTable">' +
            '<thead><tr><th>ID</th><th>用户名</th><th>密码</th><th style="text-align:right">操作</th></tr></thead>' +
            '<tbody></tbody></table>' +
            '<div class="admin-pagination" id="zkyUserPage"></div>' +
            '</div>';
        document.getElementById('zkyUserAdd').onclick = zkyUserAdd;
        document.getElementById('zkyUserKw').oninput = function () { usersState.kw = this.value.trim(); usersState.page = 1; zkyLoadUsers(); };
        zkyLoadUsers();
    }

    function zkyLoadUsers() {
        var tbody = document.querySelector('#zkyUserTable tbody');
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:40px;color:#9ca3af">⏳ 加载中...</td></tr>';
        var url = '/admin/users?page=' + usersState.page + '&size=' + PAGE_SIZE;
        if (usersState.kw) url += '&kw=' + encodeURIComponent(usersState.kw);
        zkyFetch(url).then(function (res) {
            if (res.zhang_code !== 200) { zkyToast(res.zhang_msg, 'error'); return; }
            var d = res.zhang_data;
            if (!d.list.length) {
                tbody.innerHTML = '<tr><td colspan="4"><div class="admin-empty"><div class="emoji">👥</div><div class="txt">暂无注册用户</div></div></td></tr>';
            } else {
                tbody.innerHTML = d.list.map(function (u) {
                    return '<tr>' +
                        '<td style="color:#9ca3af;font-family:monospace;font-size:12px">' + u.id + '</td>' +
                        '<td><div class="admin-user-cell"><div class="ua">' + ((u.userName || '?').charAt(0).toUpperCase()) + '</div><span style="font-weight:500">' + u.userName + '</span>' + (u.userName === 'Louis' ? '<span class="admin-tag t-cat-green" style="margin-left:8px">管理员</span>' : '') + '</div></td>' +
                        '<td style="color:#9ca3af;font-family:monospace">••••••••</td>' +
                        '<td style="text-align:right"><div class="admin-table-actions" style="justify-content:flex-end">' +
                        '<button class="admin-btn admin-btn-default admin-btn-sm" data-act="edit" data-id="' + u.id + '" data-name="' + u.userName + '" data-pwd="' + (u.password || '') + '">✏️ 编辑</button>' +
                        '<button class="admin-btn admin-btn-danger admin-btn-sm" data-act="del" data-id="' + u.id + '" data-name="' + u.userName + '">🗑 删除</button>' +
                        '</div></td></tr>';
                }).join('');
            }
            zkyRenderPage('zkyUserPage', d.total, d.page, d.size, usersState, zkyLoadUsers);
            tbody.querySelectorAll('[data-act="edit"]').forEach(function (b) { b.onclick = function () { zkyUserEdit(b); }; });
            tbody.querySelectorAll('[data-act="del"]').forEach(function (b) { b.onclick = function () { zkyUserDel(b.dataset.id, b.dataset.name); }; });
        });
    }

    function zkyUserAdd() {
        zkyModal('👤 新增用户',
            '<div class="admin-form-row"><label>用户名 *</label><input id="zuUserName" placeholder="请输入用户名"></div>' +
            '<div class="admin-form-row"><label>密码 *</label><input id="zuPassword" type="text" value="123456"></div>' +
            '<div class="admin-form-row"><label>头像 URL（可选）</label><input id="zuAvatar"></div>',
            function () {
                var body = {
                    username: document.getElementById('zuUserName').value.trim(),
                    password: document.getElementById('zuPassword').value.trim(),
                    avatar: document.getElementById('zuAvatar').value.trim()
                };
                if (!body.username || !body.password) { zkyToast('请填写用户名和密码', 'error'); return false; }
                zkyFetch('/admin/users', { method: 'POST', body: body }).then(function (res) {
                    if (res.zhang_code === 200) { zkyToast('✨ 用户创建成功', 'success'); zkyLoadUsers(); }
                    else zkyToast(res.zhang_msg, 'error');
                });
            }
        );
    }

    function zkyUserEdit(btn) {
        zkyModal('✏️ 编辑用户',
            '<div class="admin-form-row"><label>用户名</label><input id="zeUserName" value="' + (btn.dataset.name || '').replace(/"/g, '&quot;') + '"></div>' +
            '<div class="admin-form-row"><label>密码</label><input id="zePassword" value="' + (btn.dataset.pwd || '').replace(/"/g, '&quot;') + '"></div>',
            function () {
                zkyFetch('/admin/users/' + btn.dataset.id, {
                    method: 'PUT',
                    body: {
                        userName: document.getElementById('zeUserName').value.trim(),
                        password: document.getElementById('zePassword').value.trim()
                    }
                }).then(function (res) {
                    if (res.zhang_code === 200) { zkyToast('✅ 已保存', 'success'); zkyLoadUsers(); }
                    else zkyToast(res.zhang_msg, 'error');
                });
            }
        );
    }

    function zkyUserDel(id, name) {
        zkyConfirm('删除用户', '确定要删除用户「' + name + '」吗？此操作不可撤销。', function () {
            zkyFetch('/admin/users/' + id, { method: 'DELETE' }).then(function (res) {
                if (res.zhang_code === 200) { zkyToast('🗑 已删除', 'success'); zkyLoadUsers(); }
                else zkyToast(res.zhang_msg, 'error');
            });
        });
    }

    // ========== 分类管理 ==========
    function zkyRenderCategories(c) {
        c.innerHTML =
            '<div id="zkyCatCards"></div>' +
            '<div class="admin-panel">' +
            '<div class="admin-panel-header">' +
            '<div class="admin-panel-title">分类统计明细</div>' +
            '<div class="admin-panel-tools"><span style="font-size:13px;color:#9ca3af">数据自动从笔记中提取 · 实时更新</span></div>' +
            '</div>' +
            '<table class="admin-table"><thead><tr><th>分类名称</th><th>笔记数量</th><th>占比</th><th>占比条</th></tr></thead><tbody></tbody></table>' +
            '</div>';
        zkyFetch('/admin/categories').then(function (res) {
            if (res.zhang_code !== 200) { zkyToast(res.zhang_msg, 'error'); return; }
            var list = res.zhang_data;
            var total = list.reduce(function (s, c) { return s + c.count; }, 0);
            var catColorMap = {
                '穿搭': 'c-pink', '美食': 'c-green', '职场': 'c-blue', '数码': 'c-purple',
                '情感': 'c-red', '生活': 'c-slate', '推荐': 'c-red', '彩妆': 'c-pink',
                '影视': 'c-cyan'
            };
            var catIconMap = {
                '穿搭': '👗', '美食': '🍜', '职场': '💼', '数码': '📱',
                '情感': '💕', '生活': '🏠', '推荐': '⭐', '彩妆': '💄', '影视': '🎬'
            };

            var cardsEl = document.getElementById('zkyCatCards');
            if (!list.length) {
                cardsEl.innerHTML = '';
            } else {
                cardsEl.innerHTML = '<div class="admin-cat-grid">' + list.map(function (c) {
                    var pct = total ? (c.count / total * 100).toFixed(1) : 0;
                    var cls = catColorMap[c.name] || 'c-amber';
                    var icon = catIconMap[c.name] || '📌';
                    return '<div class="admin-cat-card ' + cls + '">' +
                        '<div class="cc-icon">' + icon + '</div>' +
                        '<div class="cc-name">' + c.name + '</div>' +
                        '<div class="cc-count">' + c.count + '<span class="cc-unit">条笔记</span></div>' +
                        '<div class="cc-pct">占比 ' + pct + '%</div>' +
                        '</div>';
                }).join('') + '</div>';
            }

            var colors = { '穿搭': '#ff6b80', '美食': '#10b981', '职场': '#3b82f6', '数码': '#8b5cf6', '情感': '#ff2442', '生活': '#64748b', '推荐': '#ff2442', '彩妆': '#ec4899', '影视': '#06b6d4' };
            document.querySelector('#zkyAdminContent tbody').innerHTML = list.length ? list.map(function (c) {
                var pct = total ? (c.count / total * 100).toFixed(1) : 0;
                var barColor = colors[c.name] || '#ff2442';
                return '<tr>' +
                    '<td>' + zkyCatTag(c.name) + '</td>' +
                    '<td style="font-weight:600;color:#1f2937">' + c.count + ' 条</td>' +
                    '<td style="color:#6b7280">' + pct + '%</td>' +
                    '<td style="width:200px"><div style="background:#f3f4f6;border-radius:8px;height:8px;overflow:hidden"><div style="background:linear-gradient(90deg,' + barColor + ',' + barColor + 'cc);height:100%;width:' + pct + '%;border-radius:8px;transition:width .6s"></div></div></td>' +
                    '</tr>';
            }).join('') : '<tr><td colspan="4"><div class="admin-empty"><div class="emoji">🏷️</div><div class="txt">暂无分类数据</div></div></td></tr>';
        });
    }

    // ========== 入口 ==========
    if (zkyGetToken()) zkyShowApp();
    else zkyShowLogin();

})();
