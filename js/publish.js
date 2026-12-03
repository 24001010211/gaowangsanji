/*
 * 张凯悦 24001010211
 * 2026-11-30
 * publish.js - 发布页逻辑
 */

(function () {
    'use strict';

    var titleInput = Zhang.$('#zhangTitleInput');
    var titleCount = Zhang.$('#zhangTitleCount');
    var fileInput = Zhang.$('#zhangFileInput');
    var uploadArea = Zhang.$('#zhangUploadArea');
    var previewArea = Zhang.$('#zhangPreviewArea');
    var tagInput = Zhang.$('#zhangTagInput');
    var tagList = Zhang.$('#zhangTagList');
    var publishBtn = Zhang.$('#zhangBtnPublish');
    var draftBtn = Zhang.$('#zhangBtnDraft');

    titleInput.addEventListener('input', function () {
        titleCount.textContent = titleInput.value.length;
    });

    uploadArea.addEventListener('click', function () { fileInput.click(); });
    uploadArea.addEventListener('dragover', function (e) { e.preventDefault(); });
    uploadArea.addEventListener('drop', function (e) {
        e.preventDefault();
        if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', function () {
        if (fileInput.files.length) handleFiles(fileInput.files);
    });

    function handleFiles(files) {
        var readers = Array.from(files).slice(0, 9);
        readers.forEach(function (file) {
            if (!file.type.startsWith('image/')) return;
            var reader = new FileReader();
            reader.onload = function (e) {
                var item = document.createElement('div');
                item.className = 'ZhangPreviewItem';
                item.innerHTML = '<img src="' + e.target.result + '" alt=""><div class="ZhangPreviewRemove">&times;</div>';
                item.querySelector('.ZhangPreviewRemove').addEventListener('click', function () { item.remove(); });
                previewArea.appendChild(item);
            };
            reader.readAsDataURL(file);
        });
    }

    var zhangTags = [];
    tagInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && tagInput.value.trim()) {
            e.preventDefault();
            var val = tagInput.value.trim().replace(/^#/, '');
            if (zhangTags.indexOf(val) === -1 && zhangTags.length < 5) {
                zhangTags.push(val);
                renderTags();
            }
            tagInput.value = '';
        }
    });

    function renderTags() {
        tagList.innerHTML = zhangTags.map(function (t, i) {
            return '<span class="ZhangTag">#Zhang.escapeHtml(t)<button data-idx="' + i + '">&times;</button></span>';
        }).join('');
        Zhang.$$('.ZhangTag button', tagList).forEach(function (btn) {
            btn.addEventListener('click', function () {
                zhangTags.splice(parseInt(btn.dataset.idx), 1);
                renderTags();
            });
        });
    }

    function validate() {
        if (!titleInput.value.trim()) { Zhang.toast('请输入标题'); return false; }
        var content = Zhang.$('#zhangContentInput').value.trim();
        if (!content) { Zhang.toast('请输入正文内容'); return false; }
        return true;
    }

    publishBtn.addEventListener('click', function () {
        if (!validate()) return;
        Zhang.toast('发布成功！🎉');
        setTimeout(function () {
            titleInput.value = '';
            Zhang.$('#zhangContentInput').value = '';
            titleCount.textContent = '0';
            previewArea.innerHTML = '';
            zhangTags = [];
            renderTags();
        }, 1000);
    });

    draftBtn.addEventListener('click', function () {
        Zhang.toast('草稿已保存');
    });

})();
