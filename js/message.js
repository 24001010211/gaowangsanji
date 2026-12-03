/*
 * 张凯悦 24001010211
 * 2026-11-30
 * message.js - 消息页逻辑
 */

(function () {
    'use strict';

    var listEl = Zhang.$('#zhangMsgList');

    function loadMessages() {
        listEl.innerHTML = '<div style="padding:20px;text-align:center;color:#888;">加载中...</div>';
        Zhang.API.getMessages().then(function (res) {
            renderList(res.zhang_data.list);
        });
    }

    function renderList(list) {
        if (!list || !list.length) {
            listEl.innerHTML = '<div style="padding:40px;text-align:center;color:#666;">暂无消息</div>';
            return;
        }
        var html = list.map(function (item) {
            var avatarHtml = item.userAvatar
                ? '<img src="' + item.userAvatar + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">'
                : '<div style="width:100%;height:100%;background:linear-gradient(135deg,#ff6b80,#ff2442);border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold;">' + item.userName.charAt(0) + '</div>';
            var activeClass = item.active ? ' active' : '';
            return '<div class="ZhangMsgItem' + activeClass + '" data-id="' + item.id + '">' +
                '<div class="ZhangMsgItemAvatar">' + avatarHtml + '</div>' +
                '<div class="ZhangMsgItemInfo">' +
                '<div class="ZhangMsgItemName">' + Zhang.escapeHtml(item.userName) + '</div>' +
                '<div class="ZhangMsgItemText">' + Zhang.escapeHtml(item.lastMessage) + '</div>' +
                '</div>' +
                '<div class="ZhangMsgItemTime">' + Zhang.escapeHtml(item.time) + '</div>' +
                '</div>';
        }).join('');
        listEl.innerHTML = html;

        Zhang.$$('.ZhangMsgItem', listEl).forEach(function (item) {
            item.addEventListener('click', function () {
                Zhang.$$('.ZhangMsgItem', listEl).forEach(function (i) { i.classList.remove('active'); });
                item.classList.add('active');
            });
        });
    }

    loadMessages();

})();
