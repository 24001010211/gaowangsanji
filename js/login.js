/*
 * 张凯悦 24001010211
 * login.js - 登录页逻辑
 */

function zhangTogglePwd(inputId, btn) {
    var input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
    } else {
        input.type = 'password';
    }
}

function zhangShowLoginMsg(text, isSuccess) {
    var box = document.getElementById('zhang-login-msg');
    if (!box) return;
    box.textContent = text;
    if (isSuccess) {
        box.classList.add('success');
    } else {
        box.classList.remove('success');
    }
}

function zhangDoLogin(e) {
    e.preventDefault();

    var account = document.getElementById('zhang-login-account').value.trim();
    var password = document.getElementById('zhang-login-password').value.trim();

    zhangShowLoginMsg('');

    if (!account) {
        zhangShowLoginMsg('请输入手机号或用户名');
        return false;
    }
    if (!password) {
        zhangShowLoginMsg('请输入密码');
        return false;
    }
    if (password.length < 6) {
        zhangShowLoginMsg('密码至少 6 位');
        return false;
    }

    var btn = document.querySelector('.zhang-login-btn');
    btn.disabled = true;
    btn.textContent = '登录中...';

    var basePath = '../data/';
    if (typeof Zhang !== 'undefined' && Zhang.API) {
        basePath = Zhang.API.__basePath || '../data/';
    }

    fetch(basePath + 'users.json')
        .then(function (res) { return res.json(); })
        .then(function (json) {
            var list = (json && json.zhang_data && json.zhang_data.list) || [];
            var matched = null;
            for (var i = 0; i < list.length; i++) {
                var u = list[i];
                if ((u.username === account || u.phone === account) && u.password === password) {
                    matched = u;
                    break;
                }
            }

            if (matched) {
                try {
                    sessionStorage.setItem('zhang_current_user', JSON.stringify({
                        id: matched.id,
                        username: matched.username,
                        nickname: matched.nickname || matched.username
                    }));
                } catch (err) {}
                zhangShowLoginMsg('登录成功，正在跳转...', true);
                setTimeout(function () {
                    window.location.href = '../index.html';
                }, 800);
            } else {
                zhangShowLoginMsg('账号或密码错误，请重试');
                btn.disabled = false;
                btn.textContent = '登 录';
            }
        })
        .catch(function (err) {
            console.error('[Login] Error:', err);
            zhangShowLoginMsg('登录失败，请稍后再试');
            btn.disabled = false;
            btn.textContent = '登 录';
        });

    return false;
}
