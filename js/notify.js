/*
 * 张凯悦 24001010211
 * 2026-11-30
 * notify.js - 通知页逻辑
 */

(function () {
    'use strict';

    var listEl = Zhang.$('#zhangNotifyList');
    var tabsEl = Zhang.$('.ZhangNotifyTabs');

    function loadNotifications(group) {
        listEl.innerHTML = '<div style="padding:40px;text-align:center;color:#888;">加载中...</div>';
        Zhang.API.getNotifications(group).then(function (res) {
            renderList(res.zhang_data.list);
        });
    }

    function renderList(list) {
        if (!list || !list.length) {
            listEl.innerHTML = '<div style="padding:60px;text-align:center;color:#666;">暂无通知</div>';
            return;
        }
        var html = list.map(function (item) {
            var avatarHtml = item.userAvatar
                ? '<img src="' + item.userAvatar + '" alt="">'
                : '<div style="width:100%;height:100%;background:linear-gradient(135deg,#ff6b80,#ff2442);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:14px;font-weight:bold;">' + item.userName.charAt(0) + '</div>';
            var thumbHtml = item.thumb
                ? '<div class="ZhangNotifyThumb"><img src="' + item.thumb + '" alt=""></div>'
                : '';
            return '<div class="ZhangNotifyItem">' +
                '<div class="ZhangNotifyAvatar">' + avatarHtml + '</div>' +
                '<div class="ZhangNotifyBody">' +
                '<div class="ZhangNotifyText"><strong>' + Zhang.escapeHtml(item.userName) + '</strong> ' + Zhang.escapeHtml(item.action) + '</div>' +
                (item.content ? '<div class="ZhangNotifyContent">' + Zhang.escapeHtml(item.content) + '</div>' : '') +
                '<div class="ZhangNotifyTime">' + Zhang.escapeHtml(item.time) + '</div>' +
                '</div>' + thumbHtml +
                '</div>';
        }).join('');
        listEl.innerHTML = html;
    }

    if (tabsEl) {
        tabsEl.addEventListener('click', function (e) {
            var tab = e.target.closest('.ZhangNotifyTab');
            if (!tab) return;
            var tabs = Zhang.$$('.ZhangNotifyTab', tabsEl);
            tabs.forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            loadNotifications(tab.dataset.group);
        });
    }

    loadNotifications('comments');

})();
