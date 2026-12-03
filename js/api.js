/*
 * 张凯悦 24001010211
 * 2026-11-30
 * api.js - 模拟接口层（读取本地 JSON）
 */

(function (Zhang) {
    'use strict';

    var basePath = (function () {
        var scripts = document.getElementsByTagName('script');
        for (var i = 0; i < scripts.length; i++) {
            if (scripts[i].src.indexOf('api.js') !== -1) {
                return scripts[i].src.replace(/js\/api\.js.*$/, 'data/');
            }
        }
        return './data/';
    })();

    function zkyFetchJSON(file) {
        return fetch(basePath + file)
            .then(function (res) {
                if (!res.ok) throw new Error('Network error');
                return res.json();
            })
            .catch(function (err) {
                console.error('[API] Failed to load', file, err);
                return { zhang_code: 500, zhang_msg: err.message, zhang_data: null };
            });
    }

    Zhang.API = {
        getNotes: function (params) {
            return zkyFetchJSON('notes.json').then(function (res) {
                var list = res.zhang_data ? res.zhang_data.list : [];
                if (params && params.category && params.category !== '推荐') {
                    list = list.filter(function (n) { return n.category === params.category; });
                }
                if (params && params.keyword) {
                    var kw = params.keyword.toLowerCase();
                    list = list.filter(function (n) {
                        return n.title.toLowerCase().indexOf(kw) !== -1 ||
                            n.author.toLowerCase().indexOf(kw) !== -1;
                    });
                }
                return { zhang_code: 200, zhang_msg: 'success', zhang_data: { list: list, total: list.length } };
            });
        },

        getNoteDetail: function (id) {
            var noteId = Number(id) || id;
            return Promise.all([
                zkyFetchJSON('notes.json'),
                zkyFetchJSON('note-detail.json')
            ]).then(function (results) {
                var notesRes = results[0];
                var detailRes = results[1];
                var baseNote = null;
                var detailNote = null;

                if (notesRes.zhang_data && notesRes.zhang_data.list) {
                    baseNote = notesRes.zhang_data.list.find(function (n) { return n.id === noteId; });
                }
                if (detailRes.zhang_data && Array.isArray(detailRes.zhang_data)) {
                    detailNote = detailRes.zhang_data.find(function (d) { return d.id === noteId; });
                } else if (detailRes.zhang_data && detailRes.zhang_data.id === noteId) {
                    detailNote = detailRes.zhang_data;
                }

                if (!baseNote && !detailNote) {
                    return { zhang_code: 404, zhang_msg: '笔记不存在', zhang_data: null };
                }

                var merged = Object.assign({}, baseNote || {}, detailNote || {});
                return { zhang_code: 200, zhang_msg: 'success', zhang_data: merged };
            });
        },

        getRedNotes: function (params) {
            return zkyFetchJSON('red-notes.json').then(function (res) {
                var list = res.zhang_data ? res.zhang_data.list : [];
                if (params && params.category && params.category !== '推荐') {
                    list = list.filter(function (n) { return n.category === params.category; });
                }
                if (params && params.keyword) {
                    var kw = params.keyword.toLowerCase();
                    list = list.filter(function (n) {
                        return n.title.toLowerCase().indexOf(kw) !== -1 ||
                            n.author.toLowerCase().indexOf(kw) !== -1;
                    });
                }
                return { zhang_code: 200, zhang_msg: 'success', zhang_data: { list: list, total: list.length } };
            });
        },

        getLives: function (params) {
            return zkyFetchJSON('lives.json').then(function (res) {
                var list = res.zhang_data ? res.zhang_data.list : [];
                if (params && params.category && params.category !== '推荐') {
                    list = list.filter(function (l) { return l.category === params.category; });
                }
                return { zhang_code: 200, zhang_msg: 'success', zhang_data: { list: list, total: list.length } };
            });
        },

        getNotifications: function (group) {
            return zkyFetchJSON('notifications.json').then(function (res) {
                var list = res.zhang_data ? res.zhang_data.list : [];
                if (group) {
                    list = list.filter(function (n) { return n.group === group; });
                }
                return { zhang_code: 200, zhang_msg: 'success', zhang_data: { list: list, total: list.length } };
            });
        },

        getMessages: function () {
            return zkyFetchJSON('messages.json');
        },

        searchNotes: function (keyword) {
            return Zhang.API.getNotes({ keyword: keyword });
        },

        login: function (username, password) {
            return zkyFetchJSON('users.json').then(function (res) {
                var users = res.zhang_data ? res.zhang_data.allUsers : [];
                var found = users.find(function (u) {
                    return u.userName === username && u.password === password;
                });
                if (found) {
                    var token = 'zhang_token_' + Date.now();
                    Zhang.setStorage('zhang_token', token);
                    Zhang.setStorage('zhang_currentUser', found);
                    return { zhang_code: 200, zhang_msg: '登录成功', zhang_data: { token: token, user: found } };
                }
                return { zhang_code: 401, zhang_msg: '用户名或密码错误', zhang_data: null };
            });
        },

        register: function (username, password) {
            return zkyFetchJSON('users.json').then(function (res) {
                var users = res.zhang_data ? res.zhang_data.allUsers : [];
                var exists = users.find(function (u) { return u.userName === username; });
                if (exists) {
                    return { zhang_code: 400, zhang_msg: '用户名已被注册', zhang_data: null };
                }
                var newUser = {
                    id: 'user_' + Date.now(),
                    userName: username,
                    avatar: '',
                    password: password
                };
                users.push(newUser);
                var token = 'zhang_token_' + Date.now();
                Zhang.setStorage('zhang_token', token);
                Zhang.setStorage('zhang_currentUser', newUser);
                return { zhang_code: 200, zhang_msg: '注册成功', zhang_data: { token: token, user: newUser } };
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
