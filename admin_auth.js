(function () {
    const TARGET_USER = 'nikolay_evgeneevich';
    const SECRET_CODE = 'KOLINA-7777';
    const STORAGE_KEY = 'metro_creator_verified_v1';

    function getTgUser() {
        return (window.Telegram?.WebApp?.initDataUnsafe?.user?.username || '').toLowerCase();
    }

    window.isCreatorVerified = function () {
        const tgUser = getTgUser();
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (tgUser === TARGET_USER) return true;
        if (saved && saved.user === TARGET_USER && saved.verified === true) return true;
        return false;
    };

    window.openCreatorBindModal = function () {
        if (window.isCreatorVerified()) {
            if (typeof openAdminPanel === 'function') openAdminPanel();
            return;
        }
        const nick = prompt('Привязка аккаунта Создателя.\nВведи свой @username:');
        if (!nick) return;
        const cleanNick = nick.replace(/^@/, '').trim().toLowerCase();
        if (cleanNick !== TARGET_USER) {
            alert('Доступ разрешён только для @Nikolay_Evgeneevich!');
            return;
        }
        const code = prompt('Введи секретный код подтверждения Создателя:');
        if (code !== SECRET_CODE) {
            alert('Неверный код подтверждения!');
            return;
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: TARGET_USER, verified: true }));
        if (typeof state !== 'undefined') {
            if (!state.unlockedTitles.includes('👑 Создатель')) state.unlockedTitles.push('👑 Создатель');
            state.title = '👑 Создатель';
            if (typeof save === 'function') save();
        }
        renderCreatorFloatBtn();
        alert('✅ Аккаунт @Nikolay_Evgeneevich успешно привязан! Панель Создателя активирована.');
        if (typeof openAdminPanel === 'function') openAdminPanel();
    };

    function renderCreatorFloatBtn() {
        const old = document.getElementById('creator-float-btn');
        if (old) old.remove();
        if (!window.isCreatorVerified()) return;
        const btn = document.createElement('button');
        btn.id = 'creator-float-btn';
        btn.innerText = '🛠️ АДМИН';
        btn.style.cssText = 'position:fixed;top:44px;left:10px;z-index:9998;background:#dc2626;color:#fff;border:1.5px solid #fbbf24;border-radius:8px;padding:4px 8px;font-size:10px;font-weight:900;cursor:pointer;box-shadow:0 0 12px rgba(239,68,68,0.7);';
        btn.onclick = () => { if (typeof openAdminPanel === 'function') openAdminPanel(); };
        document.body.appendChild(btn);
    }

    let secretTaps = 0, tapTimer = null;
    window.addEventListener('DOMContentLoaded', () => {
        renderCreatorFloatBtn();
        const wm = document.querySelector('.ver-watermark');
        if (wm) {
            wm.style.pointerEvents = 'auto';
            wm.style.cursor = 'pointer';
            wm.onclick = () => {
                secretTaps++;
                clearTimeout(tapTimer);
                tapTimer = setTimeout(() => { secretTaps = 0; }, 2000);
                if (secretTaps >= 5) {
                    secretTaps = 0;
                    window.openCreatorBindModal();
                }
            };
        }
    });
})();
