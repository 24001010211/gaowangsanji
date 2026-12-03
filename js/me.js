/*
 * 张凯悦 24001010211
 * 2026-11-30
 * me.js - 我的页面逻辑
 */

(function () {
    'use strict';

    var profileEl = Zhang.$('#zhangMeProfile');
    var tabsEl = Zhang.$('#zhangMeTabs');

    function renderProfile() {
        var user = Zhang.API.getCurrentUser();
        if (!user) {
            profileEl.innerHTML = '<div style="grid-column:1/-1;padding:40px;text-align:center;"><a href="./login.html" style="color:#ff2442;font-size:16px;">点击登录</a></div>';
            return;
        }
        var avatarHtml = user.avatar
            ? '<img src="' + user.avatar + '" alt="">'
            : '<div style="width:100%;height:100%;background:linear-gradient(135deg,#ff6b80,#ff2442);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:48px;font-weight:bold;">' + user.userName.charAt(0) + '</div>';
        profileEl.innerHTML =
            '<div class="ZhangMeAvatarWrapper">' + avatarHtml + '</div>' +
            '<div class="ZhangMeInfo">' +
                '<div class="ZhangMeName">' + Zhang.escapeHtml(user.userName) + '</div>' +
                (user.userId ? '<div class="ZhangMeId">小红书号：' + Zhang.escapeHtml(user.userId) + '</div>' : '') +
                '<div class="ZhangMeBio">' + (user.bio || '还没有简介') + '</div>' +
                '<div class="ZhangMeStats">' +
                    '<span>' + (user.follows || 0) + '</span>关注' +
                    '<span>' + (user.fans || 0) + '</span>粉丝' +
                    '<span>' + (user.likesCollects || 0) + '</span>获赞与收藏' +
                '</div>' +
            '</div>';
    }

    if (tabsEl) {
        tabsEl.addEventListener('click', function (e) {
            var tab = e.target.closest('.ZhangMeTab');
            if (!tab) return;
            var tabs = Zhang.$$('.ZhangMeTab', tabsEl);
            tabs.forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
        });
    }

    renderProfile();

})();
