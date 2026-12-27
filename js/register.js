const authView = document.getElementById('authView');
const profileView = document.getElementById('profileView');

function switchTab(tab) {
    document.getElementById('tabLogin').classList.toggle('active', tab === 'login');
    document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
    document.getElementById('loginForm').classList.toggle('active', tab === 'login');
    document.getElementById('regForm').classList.toggle('active', tab === 'register');
}

function showProfile(user) {
    if (!authView || !profileView) return;
    authView.style.display = 'none';
    profileView.style.display = 'block';

    document.getElementById('profileInitials').textContent = user.nick.slice(0, 2).toUpperCase();
    document.getElementById('profileNick').textContent = user.nick;
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileEmail').textContent = user.email;
    document.getElementById('profileJoined').textContent = `📅 На сайте с ${user.joined}`;

    const list = getTournamentsByOwner(user.id);
    const container = document.getElementById('myTournaments');
    if (!list.length) {
        container.innerHTML = `<p style="color:var(--muted);">Вы ещё не создали ни одного турнира. <a href="create.html">Создать</a></p>`;
    } else {
        container.innerHTML = list.map(t => `
            <div class="my-tournament-row">
                <div>
                    <a href="tournament.html?id=${t.id}" style="font-weight:700;">${t.title}</a>
                    <div style="color:var(--muted); font-size:.85rem;">${t.discipline} • ${t.date}</div>
                </div>
                <button class="btn-delete my-del-${t.id}">Удалить</button>
            </div>
        `).join('');

        list.forEach(t => {
            const btn = container.querySelector('.my-del-' + t.id);
            if (!btn) return;
            btn.addEventListener('click', () => {
                if (confirm('Удалить этот турнир?')) {
                    deleteCustomTournament(t.id);
                    showProfile(getCurrentUser());
                }
            });
        });
    }

    document.getElementById('profileLogout').onclick = logout;
}

if (authView) {
    const current = getCurrentUser();
    if (current) {
        showProfile(current);
    } else {
        document.getElementById('tabLogin').addEventListener('click', () => switchTab('login'));
        document.getElementById('tabRegister').addEventListener('click', () => switchTab('register'));
        document.getElementById('switchToRegister').addEventListener('click', (e) => {
            e.preventDefault();
            switchTab('register');
        });
        document.getElementById('switchToLogin').addEventListener('click', (e) => {
            e.preventDefault();
            switchTab('login');
        });

        const loginForm = document.getElementById('loginForm');
        const loginFields = {
            email: document.getElementById('loginEmail'),
            password: document.getElementById('loginPassword'),
        };

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            document.getElementById('err-loginEmail').textContent = '';
            document.getElementById('err-loginPassword').textContent = '';

            let valid = true;
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginFields.email.value)) {
                document.getElementById('err-loginEmail').textContent = 'Некорректный email';
                valid = false;
            }
            if (!loginFields.password.value) {
                document.getElementById('err-loginPassword').textContent = 'Введите пароль';
                valid = false;
            }
            if (!valid) return;

            const btn = loginForm.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.textContent = 'Входим...';

            try {
                const user = await loginUser({
                    email: loginFields.email.value.trim(),
                    password: loginFields.password.value,
                });
                showProfile(user);
            } catch (err) {
                btn.disabled = false;
                btn.textContent = 'Войти';
                document.getElementById('err-loginPassword').textContent = err.message;
            }
        });

        const regForm = document.getElementById('regForm');
        const fields = {
            name: {
                el: document.getElementById('name'),
                err: 'err-name',
                validate: v => v.trim().length >= 2 ? '' : 'Введите имя (мин. 2 символа)',
            },
            nick: {
                el: document.getElementById('nick'),
                err: 'err-nick',
                validate: v => /^[a-zA-Z0-9_]{3,16}$/.test(v) ? '' : 'Никнейм: 3–16 символов (буквы, цифры, _)',
            },
            email: {
                el: document.getElementById('email'),
                err: 'err-email',
                validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Некорректный email',
            },
            password: {
                el: document.getElementById('password'),
                err: 'err-password',
                validate: v => v.length >= 6 ? '' : 'Пароль должен быть не короче 6 символов',
            },
            password2: {
                el: document.getElementById('password2'),
                err: 'err-password2',
                validate: v => {
                    const p1 = document.getElementById('password').value;
                    if (!v) return 'Повторите пароль';
                    return v === p1 ? '' : 'Пароли не совпадают';
                },
            },
            agree: {
                el: document.getElementById('agree'),
                err: 'err-agree',
                validate: (_, el) => el.checked ? '' : 'Необходимо согласие',
            },
        };

        const validateField = (key) => {
            const f = fields[key];
            const msg = f.validate(f.el.value, f.el);
            document.getElementById(f.err).textContent = msg;
            return !msg;
        };

        Object.keys(fields).forEach(key => {
            const f = fields[key];
            f.el.addEventListener('input', () => validateField(key));
            f.el.addEventListener('change', () => validateField(key));
        });

        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            let valid = true;
            Object.keys(fields).forEach(key => { if (!validateField(key)) valid = false; });
            if (!valid) return;

            const submitBtn = regForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Создаём аккаунт...';

            try {
                const user = await registerUser({
                    name: fields.name.el.value.trim(),
                    nick: fields.nick.el.value.trim(),
                    email: fields.email.el.value.trim(),
                    password: fields.password.el.value,
                });

                document.getElementById('formSuccess').style.display = 'block';
                setTimeout(() => showProfile(user), 800);
            } catch (err) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Зарегистрироваться';
                const msg = err.message || 'Ошибка регистрации';
                if (msg.includes('email')) {
                    document.getElementById('err-email').textContent = msg;
                } else if (msg.includes('никнейм')) {
                    document.getElementById('err-nick').textContent = msg;
                } else {
                    alert(msg);
                }
            }
        });
    }
}