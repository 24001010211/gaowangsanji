/*
 * 张凯悦 24001010211
 * 2026-12-03
 * common.js - 公共工具函数（统一 zhang- 前缀）
 */

(function (Zhang) {
    'use strict';

    Zhang.$ = function (sel, parent) {
        return (parent || document).querySelector(sel);
    };

    Zhang.$$ = function (sel, parent) {
        return Array.from((parent || document).querySelectorAll(sel));
    };

    Zhang.formatCount = function (num) {
        if (num >= 10000) {
            return (num / 10000).toFixed(1) + '万';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k';
        }
        return String(num);
    };

    Zhang.initTabs = function (containerSel, callback) {
        var tabs = Zhang.$$(containerSel);
        if (!tabs.length) return;
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                tabs.forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
                if (typeof callback === 'function') {
                    callback(tab.dataset.group || tab.textContent.trim(), tab);
                }
            });
        });
    };

    Zhang.setStorage = function (key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
    };

    Zhang.getStorage = function (key) {
        try {
            var v = localStorage.getItem(key);
            return v ? JSON.parse(v) : null;
        } catch (e) { return null; }
    };

    Zhang.removeStorage = function (key) {
        try { localStorage.removeItem(key); } catch (e) {}
    };

    Zhang.getQuery = function (name) {
        var params = new URLSearchParams(location.search);
        return params.get(name);
    };

    Zhang.escapeHtml = function (str) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    };

    Zhang.toast = function (msg, duration) {
        duration = duration || 2000;
        var existing = Zhang.$('#zhangToast');
        if (existing) existing.remove();
        var toast = document.createElement('div');
        toast.id = 'zhangToast';
        toast.textContent = msg;
        toast.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.85);color:#fff;padding:12px 24px;border-radius:8px;z-index:9999;font-size:14px;animation:zhangToastIn 0.3s ease;';
        document.body.appendChild(toast);
        setTimeout(function () {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(function () { toast.remove(); }, 300);
        }, duration);
    };

    var styleEl = document.createElement('style');
    styleEl.textContent = '@keyframes zhangToastIn{from{opacity:0;transform:translate(-50%,-60%)}to{opacity:1;transform:translate(-50%,-50%)}}';
    document.head.appendChild(styleEl);

    Zhang.renderNotesGrid = function (list, container) {
        if (!container || !list || !list.length) {
            container.innerHTML = '<div style="color:#666;padding:40px;text-align:center;">暂无数据</div>';
            return;
        }
        var isInPages = location.pathname.indexOf('/pages/') !== -1;
        var detailHref = (isInPages ? './detail.html' : './pages/detail.html') + '?id=';
        var html = list.map(function (item) {
            var cover = item.cover || '';
            var title = Zhang.escapeHtml(item.title);
            var author = Zhang.escapeHtml(item.author);
            var likes = Zhang.formatCount(item.likes || 0);
            var overlayHtml = item.overlay ? '<div class="zhang-card-overlay">' + Zhang.escapeHtml(item.overlay) + '</div>' : '';
            var avatarHtml = item.authorAvatar && item.authorAvatar !== ''
                ? '<img src="' + item.authorAvatar + '" alt="" style="width:100%;height:100%;object-fit:cover;">'
                : '<div style="width:100%;height:100%;background:linear-gradient(135deg,#ff6b80,#ff2442);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:bold;">' + author.charAt(0) + '</div>';
            return '<a class="zhang-card" href="' + detailHref + item.id + '">' +
                '<div class="zhang-card-img-wrapper"><img src="' + cover + '" alt="" onerror="this.style.display=\'none\';this.parentNode.style.background=\'linear-gradient(135deg,#ff6b8033,#ff244233)\';" />' + overlayHtml + '</div>' +
                '<div class="zhang-card-info">' +
                '<div class="zhang-card-title">' + title + '</div>' +
                '<div class="zhang-card-footer">' +
                '<div class="zhang-author-info"><div class="zhang-author-avatar">' + avatarHtml + '</div><span class="zhang-author-name">' + author + '</span></div>' +
                '<div class="zhang-like-info"><svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg> ' + likes + '</div>' +
                '</div></div></a>';
        }).join('');
        container.innerHTML = html;
    };

    Zhang.requireLogin = function (redirectMsg) {
        if (Zhang.API && Zhang.API.isLoggedIn && Zhang.API.isLoggedIn()) {
            return true;
        }
        if (redirectMsg) Zhang.toast(redirectMsg);
        var isInPages = location.pathname.indexOf('/pages/') !== -1;
        var loginUrl = (isInPages ? './login.html' : './pages/login.html') + '?redirect=' + encodeURIComponent(location.pathname + location.search);
        setTimeout(function () { location.href = loginUrl; }, 1200);
        return false;
    };

    window.Zhang = Zhang;

})(window.Zhang || {});
