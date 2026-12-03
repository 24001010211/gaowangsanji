/*
 * 张凯悦 24001010211
 * 2026-11-30
 * home.js - 首页逻辑
 */

(function () {
    'use strict';

    var feedEl = Zhang.$('#zhangHomeFeed');
    var tabsEl = Zhang.$('#zhangHomeTabs');

    function loadNotes(category) {
        feedEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#888;">加载中...</div>';
        Zhang.API.getNotes({ category: category }).then(function (res) {
            Zhang.renderNotesGrid(res.zhang_data.list, feedEl);
        });
    }

    if (tabsEl) {
        tabsEl.addEventListener('click', function (e) {
            var tab = e.target.closest('.ZhangTabItem');
            if (!tab) return;
            var tabs = Zhang.$$('.ZhangTabItem', tabsEl);
            tabs.forEach(function (t) { t.classList.remove('active'); });
            tab.classList.add('active');
            var cat = tab.textContent.trim();
            loadNotes(cat);
        });
    }

    loadNotes('推荐');

})();
