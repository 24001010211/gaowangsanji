/*
 * 张凯悦 24001010211
 * 2026-12-08 v2 - 修复消息顺序问题
 * diandian.js - 点点AI 对接智谱AI
 */

(function () {
    'use strict';

    var area = document.getElementById('zhangDiandianArea');
    var input = document.getElementById('zhangDiandianInput');
    var sendBtn = document.getElementById('zhangDiandianSendBtn');
    var welcome = document.getElementById('zhangDiandianWelcome');
    var history = [];
    var timeShown = false;
    var msgCounter = 0;

    function scrollBottom() {
        area.scrollTop = area.scrollHeight;
    }

    function hideWelcome() {
        if (welcome && welcome.parentNode) welcome.style.display = 'none';
    }

    function escapeHtml(str) {
        var div = document.createElement('div');
        div.textContent = String(str || '');
        return div.innerHTML;
    }

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function showTimestamp() {
        if (timeShown) return;
        timeShown = true;
        var d = new Date();
        var ts = document.createElement('div');
        ts.className = 'zhang-dian-timestamp';
        ts.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
        var header = document.querySelector('.zhang-page-diandian .zhang-dian-title-container');
        if (header && header.parentNode) header.parentNode.insertBefore(ts, header.nextSibling);
    }

    function addUserMsg(text) {
        hideWelcome();
        showTimestamp();
        var msg = document.createElement('div');
        msg.className = 'zhang-dian-msg user';
        msg.innerHTML = '<div class="zhang-dian-bubble">' + escapeHtml(text) + '</div>';
        area.appendChild(msg);
        scrollBottom();
    }

    function addThinking(id) {
        hideWelcome();
        showTimestamp();
        var msg = document.createElement('div');
        msg.className = 'zhang-dian-msg ai thinking';
        msg.setAttribute('data-msg-id', id);
        msg.innerHTML = '<div class="zhang-dian-bubble"><span class="zhang-dian-dot"></span><span class="zhang-dian-dot"></span><span class="zhang-dian-dot"></span></div>';
        area.appendChild(msg);
        scrollBottom();
        return msg;
    }

    function replaceThinkingWithReply(thinkingEl, reply, id) {
        var msg = document.createElement('div');
        msg.className = 'zhang-dian-msg ai';
        msg.setAttribute('data-msg-id', id);
        msg.innerHTML =
            '<div class="zhang-dian-bubble" id="zhangAiBubble_' + id + '"></div>' +
            '<div class="zhang-dian-actions">' +
                '<span class="zhang-dian-act" title="复制"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></span>' +
                '<span class="zhang-dian-act" title="点赞"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg></span>' +
                '<span class="zhang-dian-act" title="踩"><svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/></svg></span>' +
            '</div>';
        if (thinkingEl && thinkingEl.parentNode) {
            thinkingEl.parentNode.replaceChild(msg, thinkingEl);
        } else {
            area.appendChild(msg);
        }
        typewriter(document.getElementById('zhangAiBubble_' + id), reply, 18);
        scrollBottom();
    }

    function typewriter(el, text, speed) {
        if (!el) return;
        var i = 0;
        el.textContent = '';
        var timer = setInterval(function () {
            if (i >= text.length) { clearInterval(timer); return; }
            el.textContent += text.charAt(i++);
            scrollBottom();
        }, speed);
    }

    async function callAi(text) {
        var payload = { message: text, history: history.slice(-10) };
        var resp = await fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        var res = await resp.json();
        if (res.zhang_code !== 200) throw new Error(res.zhang_msg || 'AI服务异常');
        return res.zhang_data.reply || '（点点暂时没说话哦）';
    }

    var isLoading = false;

    async function sendMessage() {
        if (isLoading) return;
        var text = input.value.trim();
        if (!text) return;
        input.value = '';
        isLoading = true;

        addUserMsg(text);
        history.push({ role: 'user', content: text });

        var id = ++msgCounter;
        var thinkingEl = addThinking(id);

        var reply;
        try {
            reply = await callAi(text);
        } catch (err) {
            reply = '哎呀，出错了：' + (err.message || '未知错误') + '\n请稍后再试试～';
            console.error('[点点AI]', err);
        }

        replaceThinkingWithReply(thinkingEl, reply, id);
        history.push({ role: 'assistant', content: reply });

        isLoading = false;
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
    });

    document.querySelectorAll('.zhang-suggestion-pill').forEach(function (el) {
        el.addEventListener('click', function () {
            input.value = el.dataset.prompt || el.textContent.trim();
            sendMessage();
        });
    });

})();
