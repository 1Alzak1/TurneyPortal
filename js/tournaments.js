const BASE_TOURNAMENTS = [
    {
        id: 1,
        title: 'CS2 Cup',
        image: 'images/Карточка CS2 Cup.jpg',
        discipline: 'Киберспорт',
        status: 'Регистрация',
        date: '15 декабря 2024',
        prize: '50 000 ₽',
        participants: 48,
        maxParticipants: 64,
        description: 'Открытый турнир по Counter-Strike 2 для команд 5x5. Формат: групповой этап + плей-офф (BO3).',
    },
    {
        id: 2,
        title: 'Шахматный блиц',
        image: 'images/Карточка Шахматный блиц.jfif',
        discipline: 'Шахматы',
        status: 'Регистрация',
        date: '20 декабря 2024',
        prize: '15 000 ₽',
        participants: 22,
        maxParticipants: 32,
        description: 'Блиц-турнир по шахматам (3+2). Швейцарская система, 9 туров.',
    },
    {
        id: 3,
        title: 'Dota 2 Battle',
        image: 'images/Карточка Dota 2 Battle.jfif',
        discipline: 'Киберспорт',
        status: 'Идёт',
        date: '10 декабря 2024',
        prize: '100 000 ₽',
        participants: 32,
        maxParticipants: 32,
        description: 'Крупный турнир по Dota 2. Плей-офф, double elimination.',
    },
    {
        id: 4,
        title: 'Монополия Турнир',
        image: 'images/Карточка Монополия Турнир.jfif',
        discipline: 'Настольные игры',
        status: 'Регистрация',
        date: '28 декабря 2024',
        prize: '10 000 ₽',
        participants: 12,
        maxParticipants: 16,
        description: 'Классическая Монополия. Победитель определяется по сумме активов.',
    },
    {
        id: 5,
        title: 'FIFA 25 League',
        image: 'images/Карточка FIFA 25 League.jfif',
        discipline: 'Киберспорт',
        status: 'Завершён',
        date: '1 декабря 2024',
        prize: '30 000 ₽',
        participants: 64,
        maxParticipants: 64,
        description: 'Турнир по EA Sports FC 25. 1x1, групповой этап + плей-офф.',
    },
    {
        id: 6,
        title: 'Шахматный рапид',
        image: 'images/Карточка Шахматный рапид.webp',
        discipline: 'Шахматы',
        status: 'Идёт',
        date: '12 декабря 2024',
        prize: '20 000 ₽',
        participants: 28,
        maxParticipants: 40,
        description: 'Рапид-турнир (10+5). Швейцарская система, 7 туров.',
    },
];

function getAllTournaments() {
    return [...BASE_TOURNAMENTS, ...getCustomTournaments()];
}

const grid = document.getElementById('tournamentsGrid');
if (grid) {
    const searchInput = document.getElementById('searchInput');
    const disciplineFilter = document.getElementById('disciplineFilter');
    const statusFilter = document.getElementById('statusFilter');
    const noResults = document.getElementById('noResults');
    const currentUser = getCurrentUser();

    const render = () => {
        const q = searchInput.value.toLowerCase().trim();
        const disc = disciplineFilter.value;
        const status = statusFilter.value;
        const all = getAllTournaments();

        const filtered = all.filter(t => {
            const matchQ = t.title.toLowerCase().includes(q);
            const matchDisc = disc === 'all' || t.discipline === disc;
            const matchStatus = status === 'all' || t.status === status;
            return matchQ && matchDisc && matchStatus;
        });

        grid.innerHTML = '';
        if (!filtered.length) {
            noResults.style.display = 'block';
            return;
        }
        noResults.style.display = 'none';

        filtered.forEach(t => {
            const card = document.createElement('div');
            card.className = 'tournament-card';
            const cover = t.image
                ? `<img src="${t.image}" alt="${t.title}" loading="lazy">`
                : '';
            const canDelete = currentUser && t.ownerId === currentUser.id;
            const deleteBtnHtml = canDelete
                ? `<button class="btn-delete delete-btn-${t.id}" title="Удалить">✕</button>`
                : '';
            card.innerHTML = `
                <div class="card-cover">
                    ${cover}
                    <span class="badge badge-${t.status}">${t.status}</span>
                </div>
                <div class="card-body">
                    <h3>${t.title}</h3>
                    <div class="tournament-meta">
                        <span>🎮 ${t.discipline}</span>
                        <span>📅 ${t.date}</span>
                        <span>💰 ${t.prize}</span>
                        <span>👥 ${t.participants}/${t.maxParticipants}</span>
                    </div>
                    <div style="display:flex; gap:10px; margin-top:auto;">
                        <a href="tournament.html?id=${t.id}" class="btn btn-outline" style="flex:1;">Подробнее</a>
                        ${deleteBtnHtml}
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        if (currentUser) {
            getAllTournaments().forEach(t => {
                if (t.ownerId !== currentUser.id) return;
                const btn = grid.querySelector('.delete-btn-' + t.id);
                if (!btn) return;
                btn.addEventListener('click', () => {
                    if (confirm('Удалить этот турнир?')) {
                        deleteCustomTournament(t.id);
                        render();
                    }
                });
            });
        }
    };

    [searchInput, disciplineFilter, statusFilter].forEach(el => {
        el.addEventListener('input', render);
        el.addEventListener('change', render);
    });
    render();
}

const tournamentPage = document.getElementById('tournamentPage');
if (tournamentPage) {
    const params = new URLSearchParams(location.search);
    const id = +params.get('id');
    const t = getAllTournaments().find(x => x.id === id);
    const currentUser = getCurrentUser();

    if (!t) {
        tournamentPage.innerHTML = `
            <h1 class="page-title">Турнир не найден</h1>
            <p>Вернитесь к <a href="tournaments.html">списку турниров</a>.</p>
        `;
    } else {
        document.title = `${t.title} — ТурнирныйПортал`;
        const fill = Math.round((t.participants / t.maxParticipants) * 100);
        const hero = t.image
            ? `<div class="tournament-hero"><img src="${t.image}" alt="${t.title}"></div>`
            : '';
        const canDelete = currentUser && t.ownerId === currentUser.id;
        const deleteBtnHtml = canDelete
            ? `<button class="btn-delete" style="width:100%; margin-top:12px;" id="deleteBtn">Удалить турнир</button>`
            : '';

        tournamentPage.innerHTML = `
            <a href="tournaments.html" class="back-link">← Назад к турнирам</a>
            <div class="tournament-layout">
                <div class="tournament-main">
                    ${hero}
                    <span class="badge badge-${t.status}">${t.status}</span>
                    <h1>${t.title}</h1>
                    <p class="tournament-desc">${t.description}</p>

                    <div class="info-grid">
                        <div class="info-tile">
                            <div class="label">Дисциплина</div>
                            <div class="value">🎮 ${t.discipline}</div>
                        </div>
                        <div class="info-tile">
                            <div class="label">Дата проведения</div>
                            <div class="value">📅 ${t.date}</div>
                        </div>
                        <div class="info-tile">
                            <div class="label">Призовой фонд</div>
                            <div class="value prize">💰 ${t.prize}</div>
                        </div>
                        <div class="info-tile">
                            <div class="label">Участники</div>
                            <div class="value">👥 ${t.participants} / ${t.maxParticipants}</div>
                        </div>
                    </div>

                    <h3 style="margin-bottom:14px;">Формат турнира</h3>
                    <p class="tournament-desc" style="margin-bottom:0;">
                        Матчи проводятся в онлайн-формате. Регистрация открыта до заполнения
                        состава участников. Все матчи транслируются на официальном канале,
                        результаты фиксируются в турнирной таблице в реальном времени.
                    </p>
                </div>

                <div class="tournament-side">
                    <div class="side-card">
                        <h3>Заполненность</h3>
                        <div class="progress-wrap">
                            <div class="progress-bar" style="width:${fill}%"></div>
                        </div>
                        <div class="progress-info">
                            <span>${t.participants} из ${t.maxParticipants}</span>
                            <span>${fill}%</span>
                        </div>
                        ${t.status === 'Регистрация'
                            ? `<button class="btn btn-primary" style="width:100%;" id="joinBtn">Зарегистрироваться</button>`
                            : `<button class="btn btn-outline" style="width:100%; opacity:.6; cursor:not-allowed;" disabled>Регистрация закрыта</button>`}
                        ${deleteBtnHtml}
                    </div>

                    <div class="side-card">
                        <h3>Организатор</h3>
                        <div class="organizer">
                            <div class="organizer-avatar">
                                <img src="images/Аватар в сайдбаре.jpg" alt="Организатор" loading="lazy">
                            </div>
                            <div class="organizer-info">
                                <strong>ТурнирныйПортал</strong>
                                <span>Официальный организатор</span>
                            </div>
                        </div>
                    </div>

                    <div class="side-card">
                        <h3>Призовые места</h3>
                        <ul class="prize-list">
                            <li><span class="place">🥇 1 место</span><span class="amount">50%</span></li>
                            <li><span class="place">🥈 2 место</span><span class="amount">30%</span></li>
                            <li><span class="place">🥉 3 место</span><span class="amount">20%</span></li>
                        </ul>
                    </div>
                </div>
            </div>
        `;

        const joinBtn = document.getElementById('joinBtn');
        if (joinBtn) {
            joinBtn.addEventListener('click', () => {
                const user = getCurrentUser();
                if (!user) {
                    location.href = 'register.html';
                    return;
                }
                joinBtn.textContent = '✅ Вы записаны';
                joinBtn.disabled = true;
                joinBtn.style.opacity = '0.7';
            });
        }

        const deleteBtn = document.getElementById('deleteBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                if (confirm('Удалить этот турнир?')) {
                    deleteCustomTournament(t.id);
                    location.href = 'tournaments.html';
                }
            });
        }
    }
}