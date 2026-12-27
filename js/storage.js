const STORAGE_USERS = 'tp_users';
const STORAGE_SESSION = 'tp_currentUserId';
const STORAGE_CUSTOM_TOURNAMENTS = 'tp_custom_tournaments';

function getUsers() {
    try { return JSON.parse(localStorage.getItem(STORAGE_USERS)) || []; }
    catch { return []; }
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function getCurrentUserId() {
    const id = localStorage.getItem(STORAGE_SESSION);
    return id ? +id : null;
}

function getCurrentUser() {
    const id = getCurrentUserId();
    if (!id) return null;
    return getUsers().find(u => u.id === id) || null;
}

function setCurrentUser(id) {
    if (id === null) localStorage.removeItem(STORAGE_SESSION);
    else localStorage.setItem(STORAGE_SESSION, String(id));
}

async function hashPassword(password) {
    const data = new TextEncoder().encode(password + '::tp_salt');
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function registerUser({ name, nick, email, password }) {
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Этот email уже зарегистрирован');
    }
    if (users.some(u => u.nick.toLowerCase() === nick.toLowerCase())) {
        throw new Error('Этот никнейм уже занят');
    }
    const passwordHash = await hashPassword(password);
    const newUser = {
        id: Date.now(),
        name,
        nick,
        email,
        passwordHash,
        joined: new Date().toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }),
    };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser.id);
    return newUser;
}

async function loginUser({ email, password }) {
    const users = getUsers();
    const hash = await hashPassword(password);
    const user = users.find(u =>
        u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === hash
    );
    if (!user) throw new Error('Неверный email или пароль');
    setCurrentUser(user.id);
    return user;
}

function logout() {
    setCurrentUser(null);
    location.reload();
}

function getCustomTournaments() {
    try { return JSON.parse(localStorage.getItem(STORAGE_CUSTOM_TOURNAMENTS)) || []; }
    catch { return []; }
}

function saveCustomTournaments(list) {
    localStorage.setItem(STORAGE_CUSTOM_TOURNAMENTS, JSON.stringify(list));
}

function saveCustomTournament(tournament) {
    const list = getCustomTournaments();
    list.push(tournament);
    saveCustomTournaments(list);
}

function deleteCustomTournament(id) {
    const list = getCustomTournaments().filter(t => t.id !== id);
    saveCustomTournaments(list);
}

function getTournamentsByOwner(ownerId) {
    return getCustomTournaments().filter(t => t.ownerId === ownerId);
}