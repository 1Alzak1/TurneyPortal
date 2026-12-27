const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

if (burger && nav) {
    burger.addEventListener('click', () => nav.classList.toggle('open'));
}

function renderAuthNav() {
    const user = getCurrentUser();
    const authLink = document.getElementById('authLink');
    if (!authLink) return;

    if (user) {
        authLink.textContent = user.nick;
        authLink.href = 'register.html';
    }
}

renderAuthNav();

const statIds = ['stat1', 'stat2', 'stat3', 'stat4'];
const statTargets = [120, 3500, 45, 12];

if (document.getElementById('stat1')) {
    const animateCounter = (el, target) => {
        const duration = 1500;
        const start = performance.now();
        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            el.textContent = Math.floor(progress * target).toLocaleString('ru-RU');
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const idx = statIds.indexOf(entry.target.id);
                animateCounter(entry.target, statTargets[idx]);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    statIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
    });
}