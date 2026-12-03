/*
 * 张凯悦 24001010211
 * detail.js - 笔记详情页逻辑
 */

var zhangDetailData = null;
var zzhangLiked = false;
var zzhangCollected = false;
var zzhangComments = [
    { name: '抓一只小蓝', text: '好漂亮的穿搭！请问链接有吗？', time: '2小时前' },
    { name: '爱穿搭的喵', text: '收藏了！秋冬就是需要这种搭配灵感', time: '昨天' }
];

function zhangGetQueryParam(key) {
    var search = window.location.search;
    if (!search) return null;
    var params = search.substring(1).split('&');
    for (var i = 0; i < params.length; i++) {
        var pair = params[i].split('=');
        if (pair[0] === key) return decodeURIComponent(pair[1] || '');
    }
    return null;
}

function zhangGetDataPath() {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
        if (scripts[i].src.indexOf('detail.js') !== -1) {
            return scripts[i].src.replace(/js\/detail\.js.*$/, 'data/');
        }
    }
    return '../data/';
}

function zhangLoadDetail() {
    var dataPath = zhangGetDataPath();
    var noteId = zhangGetQueryParam('id') || '1';

    fetch(dataPath + 'note-detail.json')
        .then(function (res) { return res.json(); })
        .then(function (json) {
            var data = (json && json.zhang_data) || {};
            zhangDetailData = data;
            zhangRenderDetail(data);
        })
        .catch(function (err) {
            console.error('[Detail] Load error:', err);
        });

    fetch(dataPath + 'notes.json')
        .then(function (res) { return res.json(); })
        .then(function (json) {
            var list = (json && json.zhang_data && json.zhang_data.list) || [];
            zhangRenderRelated(list);
        })
        .catch(function (err) {
            console.error('[Detail] Related error:', err);
        });
}

function zhangRenderDetail(d) {
    if (!d) return;

    var title = document.getElementById('zhang-detail-title');
    if (title) title.textContent = d.title || '';

    var cover = document.getElementById('zhang-detail-cover');
    if (cover && d.cover) cover.src = d.cover;

    var author = document.getElementById('zhang-detail-author');
    if (author) author.textContent = d.author || '';

    var time = document.getElementById('zhang-detail-time');
    if (time) time.textContent = d.createdAt || '';

    var views1 = document.getElementById('zhang-detail-views');
    if (views1) views1.textContent = (d.views || 0) + ' 浏览';

    var views2 = document.getElementById('zhang-detail-views-2');
    if (views2) views2.textContent = d.views || 0;

    var content = document.getElementById('zhang-detail-content');
    if (content) content.textContent = d.content || '';

    var category = document.getElementById('zhang-detail-category');
    if (category) category.textContent = d.category || '';

    var tagsBox = document.getElementById('zhang-detail-tags');
    if (tagsBox && d.tags && d.tags.length) {
        tagsBox.innerHTML = d.tags.map(function (t) {
            return '<span class="zhang-detail-tag">#' + t + '</span>';
        }).join('');
    }

    var likeCount = document.getElementById('zhang-detail-like-count');
    if (likeCount) likeCount.textContent = d.likes || 0;

    var collectCount = document.getElementById('zhang-detail-collect-count');
    if (collectCount) collectCount.textContent = d.collects || 0;
}

function zhangRenderRelated(list) {
    var box = document.getElementById('zhang-detail-related');
    if (!box || !list || !list.length) {
        box.innerHTML = '<div style="font-size:12px;color:#bbb;text-align:center;padding:20px 0;">暂无相关推荐</div>';
        return;
    }

    var picks = list.slice(0, 5);
    box.innerHTML = picks.map(function (item) {
        return '<div class="zhang-detail-related-item">' +
            '<div class="zhang-detail-related-cover"><img src="' + (item.cover || '') + '" alt=""></div>' +
            '<div class="zhang-detail-related-meta">' +
            '<div class="zhang-detail-related-title-text">' + (item.title || '') + '</div>' +
            '<div class="zhang-detail-related-author">' + (item.author || '') + ' · ' + (item.likes || 0) + ' 赞</div>' +
            '</div></div>';
    }).join('');
}

function zhangToggleLike() {
    zzhangLiked = !zzhangLiked;
    var btn = document.querySelector('.zhang-like-btn');
    var countEl = document.getElementById('zhang-detail-like-count');
    if (!btn) return;

    var cur = parseInt(countEl.textContent) || 0;
    if (zzhangLiked) {
        btn.classList.add('liked');
        btn.querySelectorAll('svg path')[0].setAttribute('fill', '#ff2442');
        countEl.textContent = cur + 1;
    } else {
        btn.classList.remove('liked');
        btn.querySelectorAll('svg path')[0].setAttribute('fill', 'currentColor');
        countEl.textContent = Math.max(0, cur - 1);
    }
}

function zhangToggleCollect() {
    zzhangCollected = !zzhangCollected;
    var btn = document.querySelector('.zhang-collect-btn');
    var countEl = document.getElementById('zhang-detail-collect-count');
    if (!btn) return;

    var cur = parseInt(countEl.textContent) || 0;
    if (zzhangCollected) {
        btn.classList.add('collected');
        btn.querySelectorAll('svg path')[0].setAttribute('fill', '#ff2442');
        countEl.textContent = cur + 1;
    } else {
        btn.classList.remove('collected');
        btn.querySelectorAll('svg path')[0].setAttribute('fill', 'currentColor');
        countEl.textContent = Math.max(0, cur - 1);
    }
}

function zhangSubmitComment() {
    var input = document.getElementById('zhang-detail-cmt-input');
    var text = input.value.trim();
    if (!text) return;

    zzhangComments.unshift({
        name: '小红薯我',
        text: text,
        time: '刚刚'
    });

    input.value = '';
    zhangRenderComments();
}

function zhangRenderComments() {
    var box = document.getElementById('zhang-detail-cmt-list');
    var commentCountEl = document.getElementById('zhang-detail-comment-count');
    if (!box) return;

    if (!zzhangComments.length) {
        box.innerHTML = '<div class="zhang-detail-empty-comment">暂无评论，快来抢沙发～</div>';
        if (commentCountEl) commentCountEl.textContent = '0';
        return;
    }

    box.innerHTML = zzhangComments.map(function (c) {
        return '<div class="zhang-detail-comment-item">' +
            '<div class="zhang-detail-comment-avatar"></div>' +
            '<div class="zhang-detail-comment-body">' +
            '<div class="zhang-detail-comment-name">' + c.name + '</div>' +
            '<div class="zhang-detail-comment-text">' + c.text + '</div>' +
            '<div class="zhang-detail-comment-time">' + c.time + '</div>' +
            '</div></div>';
    }).join('');

    if (commentCountEl) commentCountEl.textContent = zzhangComments.length;
}

document.addEventListener('DOMContentLoaded', function () {
    zhangLoadDetail();
    zhangRenderComments();

    var cmtInput = document.getElementById('zhang-detail-cmt-input');
    if (cmtInput) {
        cmtInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') zhangSubmitComment();
        });
    }

    var followBtn = document.getElementById('zhang-detail-follow');
    if (followBtn) {
        followBtn.addEventListener('click', function () {
            if (followBtn.classList.contains('followed')) {
                followBtn.classList.remove('followed');
                followBtn.textContent = '+ 关注';
            } else {
                followBtn.classList.add('followed');
                followBtn.textContent = '已关注';
            }
        });
    }
});
