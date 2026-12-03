/*
 * 张凯悦 24001010211
 * red.js - RED/购物页逻辑
 */

(function () {
    'use strict';

    var feedEl = Zhang.$('#zhangRedFeed');
    var tabsEl = Zhang.$('#zhangRedTabs');

    function loadRedNotes(category) {
        feedEl.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#888;">加载中...</div>';
        Zhang.API.getRedNotes({ category: category }).then(function (res) {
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
            loadRedNotes(cat);
        });
    }

    loadRedNotes('推荐');

})();
