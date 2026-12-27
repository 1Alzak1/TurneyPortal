const createLocked = document.getElementById('createLocked');
const createView = document.getElementById('createView');
const currentUser = getCurrentUser();

if (createLocked && createView) {
    if (!currentUser) {
        createLocked.style.display = 'block';
    } else {
        createView.style.display = 'block';

        const form = document.getElementById('createForm');
        const fields = {
            title: {
                el: document.getElementById('title'),
                err: 'err-title',
                validate: v => v.trim().length >= 3 ? '' : 'Название: мин. 3 символа',
            },
            discipline: {
                el: document.getElementById('discipline'),
                err: 'err-discipline',
                validate: v => v ? '' : 'Выберите дисциплину',
            },
            date: {
                el: document.getElementById('date'),
                err: 'err-date',
                validate: v => v ? '' : 'Укажите дату',
            },
            prize: {
                el: document.getElementById('prize'),
                err: 'err-prize',
                validate: v => v !== '' && +v >= 0 ? '' : 'Укажите призовой фонд',
            },
            maxParticipants: {
                el: document.getElementById('maxParticipants'),
                err: 'err-maxParticipants',
                validate: v => v !== '' && +v >= 2 ? '' : 'Минимум 2 участника',
            },
            description: {
                el: document.getElementById('description'),
                err: 'err-description',
                validate: v => v.trim().length >= 10 ? '' : 'Описание: мин. 10 символов',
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

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            let valid = true;
            Object.keys(fields).forEach(key => { if (!validateField(key)) valid = false; });
            if (!valid) return;

            const dateValue = fields.date.el.value;
            const formattedDate = new Date(dateValue).toLocaleDateString('ru-RU', {
                day: 'numeric', month: 'long', year: 'numeric',
            });

            const imageInput = document.getElementById('image').value.trim();

            const tournament = {
                id: Date.now(),
                ownerId: currentUser.id,
                title: fields.title.el.value.trim(),
                discipline: fields.discipline.el.value,
                status: 'Регистрация',
                date: formattedDate,
                prize: `${(+fields.prize.el.value).toLocaleString('ru-RU')} ₽`,
                participants: 0,
                maxParticipants: +fields.maxParticipants.el.value,
                description: fields.description.el.value.trim(),
                image: imageInput,
            };

            saveCustomTournament(tournament);

            document.getElementById('formSuccess').style.display = 'block';
            setTimeout(() => {
                location.href = `tournament.html?id=${tournament.id}`;
            }, 1000);
        });
    }
}