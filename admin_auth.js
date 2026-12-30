(function () {
    const TARGET_USER = 'nikolay_evgeneevich';
    const SECRET_CODE = 'KOLINA-7777';
    const STORAGE_KEY = 'metro_creator_verified_v1';

    function getTgUser() {
        return (window.Telegram?.WebApp?.initDataUnsafe?.user?.username || '').toLowerCase();
    }

    window.isCreatorVerified = function () {
        if (getTgUser() === TARGET_USER) return true;
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            return !!(saved && saved.user === TARGET_USER && saved.verified === true);
        } catch (e) { return false; }
    };

    window.openCreatorBindModal = function () {
        if (window.isCreatorVerified()) {
            if (typeof openAdminPanel === 'function') openAdminPanel();
            return;
        }
        let box = document.getElementById('creator-bind-modal');
        if (!box) {
            box = document.createElement('div');
            box.id = 'creator-bind-modal';
            box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(5,6,10,0.94);display:flex;justify-content:center;align-items:center;padding:16px;';
            box.innerHTML = `
                <div style="width:100%;max-width:340px;background:#151926;border:1.5px solid #fbbf24;border-radius:14px;padding:16px;color:#fff;box-shadow:0 0 30px rgba(251,191,36,0.3);">
                    <div style="font-size:14px;font-weight:900;color:#fbbf24;margin-bottom:6px;">🔐 Вход Создателя</div>
                    <div style="font-size:11px;color:#94a3b8;margin-bottom:10px;">Привяжи аккаунт @Nikolay_Evgeneevich с помощью секретного кода:</div>
                    <input id="cb-nick" placeholder="Введи @Nikolay_Evgeneevich" style="width:100%;padding:8px;margin-bottom:8px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #334155;font-size:12px;">
                    <input id="cb-code" type="password" placeholder="Код подтверждения" style="width:100%;padding:8px;margin-bottom:10px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #334155;font-size:12px;">
                    <div id="cb-err" style="color:#ef4444;font-size:11px;margin-bottom:8px;min-height:14px;"></div>
                    <div style="display:flex;gap:8px;">
                        <button id="cb-submit" style="flex:1;background:#10b981;color:#fff;border:none;padding:9px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">Подтвердить</button>
                        <button id="cb-close" style="background:#334155;color:#fff;border:none;padding:9px 12px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">✕</button>
                    </div>
                </div>`;
            document.body.appendChild(box);
            document.getElementById('cb-close').onclick = () => { box.style.display = 'none'; };
            document.getElementById('cb-submit').onclick = () => {
                const nick = document.getElementById('cb-nick').value.replace(/^@/, '').trim().toLowerCase();
                const code = document.getElementById('cb-code').value.trim();
                const err = document.getElementById('cb-err');
                if (nick !== TARGET_USER) { err.innerText = 'Доступ разрешён только @Nikolay_Evgeneevich!'; return; }
                if (code !== SECRET_CODE) { err.innerText = 'Неверный секретный код!'; return; }
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: TARGET_USER, verified: true }));
                box.style.display = 'none';
                if (typeof state !== 'undefined') {
                    if (!state.unlockedTitles.includes('👑 Создатель')) state.unlockedTitles.push('👑 Создатель');
                    state.title = '👑 Создатель';
                    if (typeof save === 'function') save();
                }
                renderCreatorFloatBtn();
                if (typeof openAdminPanel === 'function') openAdminPanel();
            };
        }
        box.style.display = 'flex';
    };

    function renderCreatorFloatBtn() {
        const old = document.getElementById('creator-float-btn');
        if (old) old.remove();
        if (!window.isCreatorVerified()) return;
        const btn = document.createElement('button');
        btn.id = 'creator-float-btn';
        btn.innerText = '🛠️ АДМИН';
        btn.style.cssText = 'position:fixed;top:44px;left:10px;z-index:9998;background:#dc2626;color:#fff;border:1.5px solid #fbbf24;border-radius:8px;padding:5px 9px;font-size:10px;font-weight:900;cursor:pointer;box-shadow:0 0 12px rgba(239,68,68,0.8);';
        btn.onclick = () => { if (typeof openAdminPanel === 'function') openAdminPanel(); };
        document.body.appendChild(btn);
    }

    let secretTaps = 0, tapTimer = null;
    function initCreatorBind() {
        renderCreatorFloatBtn();
        const wm = document.querySelector('.ver-watermark');
        if (wm) {
            wm.style.pointerEvents = 'auto';
            wm.style.cursor = 'pointer';
            wm.style.padding = '8px';
            wm.onclick = () => {
                secretTaps++;
                clearTimeout(tapTimer);
                tapTimer = setTimeout(() => { secretTaps = 0; }, 2500);
                if (secretTaps >= 5) {
                    secretTaps = 0;
                    window.openCreatorBindModal();
                }
            };
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCreatorBind);
    else initCreatorBind();
})();
