/*
 * 张凯悦 24001010211
 * 2026-12-03
 * api.js - 前端接口层（调用服务端 /api/xxx 路由）
 */

(function (Zhang) {
    'use strict';

    var API_BASE = '/api';

    function zkyFetch(path, options) {
        var opts = options || {};
        if (opts.body) {
            opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
            opts.body = JSON.stringify(opts.body);
        }
        return fetch(API_BASE + path, opts)
            .then(function (res) { return res.json(); })
            .catch(function (err) {
                console.error('[API]', path, err);
                return { zhang_code: 500, zhang_msg: err.message, zhang_data: null };
            });
    }

    function zkyBuildQuery(params) {
        if (!params) return '';
        var parts = [];
        for (var k in params) {
            if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
                parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
            }
        }
        return parts.length ? '?' + parts.join('&') : '';
    }

    Zhang.API = {
        getNotes: function (params) {
            var qs = {};
            if (params && params.category && params.category !== '推荐') qs.category = params.category;
            if (params && params.keyword) qs.keyword = params.keyword;
            return zkyFetch('/notes' + zkyBuildQuery(qs));
        },

        getNoteDetail: function (id) {
            return zkyFetch('/notes/detail?id=' + encodeURIComponent(id));
        },

        getRedNotes: function (params) {
            var qs = {};
            if (params && params.category && params.category !== '推荐') qs.category = params.category;
            return zkyFetch('/red/notes' + zkyBuildQuery(qs));
        },

        getLives: function (params) {
            var qs = {};
            if (params && params.category && params.category !== '推荐') qs.category = params.category;
            return zkyFetch('/lives' + zkyBuildQuery(qs));
        },

        getNotifications: function (group) {
            var qs = group ? { group: group } : {};
            return zkyFetch('/notifications' + zkyBuildQuery(qs));
        },

        getMessages: function () {
            return zkyFetch('/messages');
        },

        searchNotes: function (keyword) {
            return zkyFetch('/search?kw=' + encodeURIComponent(keyword || ''));
        },

        login: function (username, password) {
            return zkyFetch('/login', {
                method: 'POST',
                body: { username: username, password: password }
            }).then(function (res) {
                if (res.zhang_code === 200) {
                    Zhang.setStorage('zhang_token', res.zhang_data.token);
                    Zhang.setStorage('zhang_currentUser', res.zhang_data.user);
                }
                return res;
            });
        },

        register: function (username, password) {
            return zkyFetch('/register', {
                method: 'POST',
                body: { username: username, password: password }
            }).then(function (res) {
                if (res.zhang_code === 200) {
                    Zhang.setStorage('zhang_token', res.zhang_data.token);
                    Zhang.setStorage('zhang_currentUser', res.zhang_data.user);
                }
                return res;
            });
        },

        getCurrentUser: function () {
            return Zhang.getStorage('zhang_currentUser');
        },

        isLoggedIn: function () {
            return !!Zhang.getStorage('zhang_token');
        },

        logout: function () {
            Zhang.removeStorage('zhang_token');
            Zhang.removeStorage('zhang_currentUser');
        }
    };

})(window.Zhang || {});
