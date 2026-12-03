/*
 * 张凯悦 24001010211
 * register.js - 注册页逻辑
 */

var zzhangCodeCountdown = 0;

function zhangTogglePwd(inputId, btn) {
    var input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
    } else {
        input.type = 'password';
    }
}

function zhangShowRegMsg(text, isSuccess) {
    var box = document.getElementById('zhang-reg-msg');
    if (!box) return;
    box.textContent = text;
    if (isSuccess) {
        box.classList.add('success');
    } else {
        box.classList.remove('success');
    }
}

function zhangSendCode() {
    var phoneInput = document.getElementById('zhang-reg-phone');
    var phone = phoneInput.value.trim();
    var btn = document.getElementById('zhang-reg-code-btn');

    if (!/^1\d{10}$/.test(phone)) {
        zhangShowRegMsg('请先输入有效的 11 位手机号');
        return;
    }

    btn.disabled = true;
    zzhangCodeCountdown = 60;
    zhangShowRegMsg('验证码已发送，请查收（模拟验证码：123456）', true);

    var timer = setInterval(function () {
        zzhangCodeCountdown--;
        if (zzhangCodeCountdown <= 0) {
            clearInterval(timer);
            btn.disabled = false;
            btn.textContent = '获取验证码';
        } else {
            btn.textContent = zzhangCodeCountdown + 's 后重发';
        }
    }, 1000);
}

function zhangValidateUsername(name) {
    if (!name) return '用户名不能为空';
    if (name.length < 3) return '用户名至少 3 位';
    if (name.length > 16) return '用户名最多 16 位';
    if (!/^[\u4e00-\u9fa5a-zA-Z0-9_]+$/.test(name)) return '用户名只能含中文、字母、数字、下划线';
    return null;
}

function zhangDoRegister(e) {
    e.preventDefault();

    var username = document.getElementById('zhang-reg-username').value.trim();
    var phone = document.getElementById('zhang-reg-phone').value.trim();
    var code = document.getElementById('zhang-reg-code').value.trim();
    var password = document.getElementById('zhang-reg-password').value.trim();
    var password2 = document.getElementById('zhang-reg-password2').value.trim();
    var agree = document.getElementById('zhang-reg-agree').checked;

    zhangShowRegMsg('');

    var err = zhangValidateUsername(username);
    if (err) { zhangShowRegMsg(err); return false; }

    if (!/^1\d{10}$/.test(phone)) {
        zhangShowRegMsg('请输入有效的 11 位手机号');
        return false;
    }

    if (!code) {
        zhangShowRegMsg('请输入验证码');
        return false;
    }
    if (code !== '123456') {
        zhangShowRegMsg('验证码错误（模拟环境请输入 123456）');
        return false;
    }

    if (password.length < 6) {
        zhangShowRegMsg('密码至少 6 位');
        return false;
    }
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
        zhangShowRegMsg('密码需同时包含字母和数字');
        return false;
    }
    if (password !== password2) {
        zhangShowRegMsg('两次输入的密码不一致');
        return false;
    }

    if (!agree) {
        zhangShowRegMsg('请先同意用户协议和隐私政策');
        return false;
    }

    var btn = document.querySelector('.zhang-register-btn');
    btn.disabled = true;
    btn.textContent = '注册中...';

    var basePath = '../data/';
    fetch(basePath + 'users.json')
        .then(function (res) { return res.json(); })
        .then(function (json) {
            var list = (json && json.zhang_data && json.zhang_data.list) || [];
            for (var i = 0; i < list.length; i++) {
                if (list[i].username === username) {
                    zhangShowRegMsg('该用户名已被注册');
                    btn.disabled = false;
                    btn.textContent = '注 册';
                    return;
                }
                if (list[i].phone === phone) {
                    zhangShowRegMsg('该手机号已被注册');
                    btn.disabled = false;
                    btn.textContent = '注 册';
                    return;
                }
            }

            zhangShowRegMsg('注册成功！即将跳转登录页...', true);
            setTimeout(function () {
                window.location.href = 'login.html';
            }, 1200);
        })
        .catch(function (err) {
            console.error('[Register] Error:', err);
            zhangShowRegMsg('注册失败，请稍后再试');
            btn.disabled = false;
            btn.textContent = '注 册';
        });

    return false;
}
