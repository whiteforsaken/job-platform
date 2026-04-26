function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML;
}


function getVacancyFromApplication(application) {
    if (!application) {
        return null;
    }

    if (application.vacancy) {
        return application.vacancy;
    }

    if (application.Vacancy) {
        return application.Vacancy;
    }

    return null;
}

function getApplicationStatusText(status) {
    if (status === 'new') {
        return 'Новый отклик';
    }

    if (status === 'in_review') {
        return 'На рассмотрении';
    }

    if (status === 'accepted') {
        return 'Принят';
    }

    if (status === 'rejected') {
        return 'Отклонён';
    }

    return status || 'Не указан';
}

function getApplicationStatusClass(status) {
    if (status === 'new') {
        return 'badge_new';
    }

    if (status === 'in_review') {
        return 'badge_in_review';
    }

    if (status === 'accepted') {
        return 'badge_accepted';
    }

    if (status === 'rejected') {
        return 'badge_archived';
    }

    return 'badge_status';
}


function getCompanyName(vacancy) {
    if (vacancy.company && vacancy.company.name) {
        return vacancy.company.name;
    }

    return 'Компания не указана';
}

function getApplicationDate(application) {
    const rawDate = application.createdAt || application.created_at;

    if (!rawDate) {
        return 'Дата не указана';
    }

    return new Date(rawDate).toLocaleString('ru-RU');
}

function createApplicationCard(application) {
    const vacancy = getVacancyFromApplication(application);
    const statusClass = getApplicationStatusClass(application.status);
    const statusText = getApplicationStatusText(application.status);

    const card = document.createElement('article');
    card.className = 'card';

    if (!vacancy) {
        card.innerHTML = `
            <span class="badge ${statusClass}">${escapeHtml(statusText)}</span>
            <h3 class="card__title">Вакансия недоступна</h3>

            <div class="meta-list">
                <div class="meta-list__item">
                    <span class="meta-list__label">Дата отклика:</span>
                    <span>${escapeHtml(getApplicationDate(application))}</span>
                </div>
            </div>
        `;

        return card;
    }

    card.innerHTML = `
        <span class="badge ${statusClass}">${escapeHtml(statusText)}</span>
        <h3 class="card__title">${escapeHtml(vacancy.title || 'Вакансия без названия')}</h3>

        <div class="tag-list">
            <span class="tag">${escapeHtml(vacancy.specialization || 'Специализация не указана')}</span>
        </div>

                <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Компания:</span>
                <span>${escapeHtml(getCompanyName(vacancy))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Зарплата:</span>
                <span>${escapeHtml(vacancy.salary || 'Не указана')}</span>
            </div>
            <div class="meta-list__item">
                <span class="meta-list__label">Дата отклика:</span>
                <span>${escapeHtml(getApplicationDate(application))}</span>
            </div>
        </div>

        <div class="card__actions">
            <a class="button" href="/vacancies/${encodeURIComponent(vacancy.id)}">Открыть вакансию</a>
        </div>
    `;

    return card;
}

function renderApplications(applications) {
    const list = document.getElementById('candidateApplicationsList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(applications) || applications.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Откликов пока нет. Перейдите к списку вакансий и отправьте первый отклик.';

        list.appendChild(message);
        return;
    }

    applications.forEach((application) => {
        list.appendChild(createApplicationCard(application));
    });
}

async function loadMyApplications() {
    try {
        const user = await window.requireAuth('candidate');

        if (!user) {
            return;
        }

        window.setMessage('candidateApplicationsMessage', 'Загрузка откликов...');

        const data = await window.apiRequest('/api/applications/my');
        const applications = data.applications || [];

        renderApplications(applications);

        const messageElement = document.getElementById('candidateApplicationsMessage');

        if (messageElement) {
            messageElement.textContent = '';
            messageElement.style.display = 'none';
        }
    } catch (error) {
        window.setMessage('candidateApplicationsMessage', error.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadMyApplications();
});