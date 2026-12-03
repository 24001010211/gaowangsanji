/*
 * 张凯悦 24001010211
 * 2026-11-30
 * live.js - 直播页逻辑
 */

(function () {
    'use strict';

    var gridEl = Zhang.$('#zhangLiveGrid');
    var tabsEl = Zhang.$('#zhangLiveTabs');

    function loadLives(category) {
        gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#888;">加载中...</div>';
        Zhang.API.getLives({ category: category }).then(function (res) {
            renderLives(res.zhang_data.list);
        });
    }

    function renderLives(list) {
        if (!list || !list.length) {
            gridEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#666;">暂无直播</div>';
            return;
        }
        var html = list.map(function (item) {
            var viewers = Zhang.formatCount(item.viewers || 0);
            var author = Zhang.escapeHtml(item.author);
            var title = Zhang.escapeHtml(item.title);
            var cover = item.cover || '';
            var imgHtml = cover
                ? '<img src="' + cover + '" alt="" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';">'
                : '';
            var bgHtml = '<div class="ZhangLiveBg" style="' + (cover ? 'display:none;' : '') + 'background:linear-gradient(135deg,#2a2a2a,#1a1a1a);"></div>';
            return '<div class="ZhangLiveCard">' +
                '<div class="ZhangLiveThumb">' +
                '<div class="ZhangLiveBadge">LIVE</div>' +
                imgHtml +
                bgHtml +
                '</div>' +
                '<div class="ZhangLiveInfo">' +
                '<div class="ZhangLiveTitle">' + title + '</div>' +
                '<div class="ZhangLiveMeta">' +
                '<span class="ZhangLiveAuthor">' + author + '</span>' +
                '<span class="ZhangViewInfo"><svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg> ' + viewers + '</span>' +
                '</div></div></div>';
        }).join('');
        gridEl.innerHTML = html;
    }

    if (tabsEl) {
        tabsEl.addEventListener('click', function (e) {
            var tab = e.target.closest('.ZhangTabItem');
            if (!tab) return;
            var tabs = Zhang.$$('.ZhangTabItem', tabsEl);
            tabs.forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            loadLives(tab.textContent.trim());
        });
    }

    loadLives('推荐');

})();
