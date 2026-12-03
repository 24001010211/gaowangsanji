/*
 * 张凯悦 24001010211
 * 2026-11-30
 * diandian.js - 点点AI对话逻辑
 */

(function () {
    'use strict';

    var area = Zhang.$('#zhangDiandianArea');
    var input = Zhang.$('#zhangDiandianInput');
    var sendBtn = Zhang.$('#zhangDiandianSendBtn');
    var suggestions = Zhang.$$('.ZhangDiandianSuggestion');

    function addUserMsg(text) {
        var msg = document.createElement('div');
        msg.className = 'ZhangDiandianMsg ZhangDiandianMsgUser';
        msg.innerHTML = '<div class="ZhangDiandianBubble">' + Zhang.escapeHtml(text) + '</div>';
        area.appendChild(msg);
        area.scrollTop = area.scrollHeight;
    }

    function addAiMsg(text) {
        var msg = document.createElement('div');
        msg.className = 'ZhangDiandianMsg ZhangDiandianMsgAi';
        msg.innerHTML = '<div class="ZhangDiandianAvatar">AI</div><div class="ZhangDiandianBubble ZhangDiandianBubbleAi">' + Zhang.escapeHtml(text) + '</div>';
        area.appendChild(msg);
        area.scrollTop = area.scrollHeight;
    }

    function addTyping() {
        var msg = document.createElement('div');
        msg.className = 'ZhangDiandianMsg ZhangDiandianMsgAi';
        msg.id = 'zhangTyping';
        msg.innerHTML = '<div class="ZhangDiandianAvatar">AI</div><div class="ZhangDiandianBubble ZhangDiandianBubbleAi">点点正在思考...</div>';
        area.appendChild(msg);
        area.scrollTop = area.scrollHeight;
    }

    function removeTyping() {
        var t = Zhang.$('#zhangTyping');
        if (t) t.remove();
    }

    var zhangReplies = {
        default: ['好的！我来帮你想想~', '嗯嗯，这个主意不错！让我帮你细化一下：', '收到！我觉得可以这样：'],
        note: ['好的，这是为你生成的小红书笔记：\n\n标题：秋冬穿搭｜3件单品搞定高级感\n\n正文：今年秋冬我最爱的3件单品分享给大家，件件都是百搭神器！\n\n1. 大地色大衣 —— 永不过时\n2. 高领针织 —— 内搭神器\n3. 马丁靴 —— 酷飒必备\n\n#秋冬穿搭 #OOTD #男生穿搭', '来啦来啦！这篇穿搭笔记给你参考：\n\n🔥标题：秋冬男生必入的5件单品\n\n正文：作为一个穿搭爱好者，今天分享我秋冬最常穿的5件单品，平价又好搭！\n\n记得点赞收藏哦～'],
        coffee: ['北京小众咖啡馆推荐：\n\n1️⃣ 铁手咖啡制造局（巷子里的复古咖啡馆）\n2️⃣ Metal Hands（超火的工业风）\n3️⃣ SOE Coffee（精品手冲）\n4️⃣ 大小咖啡（胡同里的宝藏）\n\n这些都值得去打卡！☕'],
        beauty: ['美妆产品小红书标题模板：\n\n1. 封神！这个XX也太好用了吧\n2. 挖到宝了！平价XX天花板\n3. 姐妹们冲！XX测评来啦\n4. 不允许还有人不知道XX\n5. 亲测有效！XX使用分享'],
        fitness: ['7天健身计划（适合新手）：\n\nDay1 胸部+三头\nDay2 背部+二头\nDay3 休息/有氧\nDay4 腿部\nDay5 肩部\nDay6 腹部+有氧\nDay7 休息\n\n每次训练30-45分钟，循序渐进！💪']
    };

    function getReply(text) {
        var lower = text.toLowerCase();
        if (lower.indexOf('穿搭') !== -1 || lower.indexOf('笔记') !== -1) return zhangReplies.note[Math.floor(Math.random() * zhangReplies.note.length)];
        if (lower.indexOf('咖啡') !== -1 || lower.indexOf('打卡') !== -1) return zhangReplies.coffee;
        if (lower.indexOf('美妆') !== -1 || lower.indexOf('标题') !== -1) return zhangReplies.beauty;
        if (lower.indexOf('健身') !== -1 || lower.indexOf('计划') !== -1) return zhangReplies.fitness;
        return zhangReplies.default[Math.floor(Math.random() * zhangReplies.default.length)];
    }

    function sendMessage() {
        var text = input.value.trim();
        if (!text) return;
        input.value = '';
        addUserMsg(text);
        addTyping();
        setTimeout(function () {
            removeTyping();
            addAiMsg(getReply(text));
        }, 1200);
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') sendMessage();
    });

    suggestions.forEach(function (el) {
        el.addEventListener('click', function () {
            input.value = el.dataset.prompt;
            sendMessage();
        });
    });

})();
