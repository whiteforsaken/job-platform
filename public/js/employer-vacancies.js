function getVacancyField(vacancy, camelCaseName, snakeCaseName) {
    return vacancy[camelCaseName] || vacancy[snakeCaseName] || '';
}

function getStatusText(status) {
    if (status === 'draft') {
        return 'Черновик';
    }

    if (status === 'published') {
        return 'Опубликована';
    }

    if (status === 'archived') {
        return 'Снята с публикации';
    }

    return status || 'Не указан';
}

function getStatusClass(status) {
    if (status === 'published') {
        return 'badge_published';
    }

    if (status === 'archived') {
        return 'badge_archived';
    }

    return 'badge_status';
}

function getEmploymentTypeLabel(value) {
    const labels = {
        full_time: 'Полная занятость',
        part_time: 'Частичная занятость',
        internship: 'Стажировка',
        contract: 'Контракт',
    };

    return labels[value] || value || 'Не указан';
}

function getWorkFormatLabel(value) {
    const labels = {
        office: 'Офис',
        remote: 'Удалённо',
        hybrid: 'Гибрид',
    };

    return labels[value] || value || 'Не указан';
}

function createEmployerVacancyCard(vacancy) {
    const card = document.createElement('article');
    card.className = 'card';

    const employmentType = getVacancyField(vacancy, 'employmentType', 'employment_type');
    const workFormat = getVacancyField(vacancy, 'workFormat', 'work_format');
    const statusText = getStatusText(vacancy.status);


    const publishButton = vacancy.status === 'published'
        ? `<button class="button button_secondary" type="button" data-action="unpublish" data-vacancy-id="${vacancy.id}">Снять с публикации</button>`
        : `<button class="button" type="button" data-action="publish" data-vacancy-id="${vacancy.id}">Опубликовать</button>`;

    card.innerHTML = `
               <h3 class="card__title">${vacancy.title || 'Без названия'}</h3>

        <div class="tag-list">
            <span class="tag">${vacancy.specialization || 'Специализация не указана'}</span>
        </div>

          <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Статус:</span>
                <span>${statusText}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Зарплата:</span>
                <span>${vacancy.salary || 'Не указана'}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Формат:</span>
                <span>${getWorkFormatLabel(workFormat)}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Занятость:</span>
                <span>${getEmploymentTypeLabel(employmentType)}</span>
            </div>
        </div>

        <div class="card__actions">
            <a class="button" href="/employer/vacancies/${vacancy.id}/edit">Редактировать</a>
            <a class="button button_secondary" href="/employer/vacancies/${vacancy.id}/applications">Отклики</a>
            ${publishButton}
        </div>
    `;

    return card;
}

function renderEmployerVacancies(vacancies) {
    const list = document.getElementById('employerVacanciesList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(vacancies) || vacancies.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Вакансий пока нет. Создайте первую вакансию, чтобы начать получать отклики кандидатов.';

        list.appendChild(message);
        return;
    }

    vacancies.forEach((vacancy) => {
        list.appendChild(createEmployerVacancyCard(vacancy));
    });
}

async function loadEmployerVacancies() {
    try {
        const user = await window.requireAuth('employer');

        if (!user) {
            return;
        }

        window.setMessage('employerVacanciesMessage', 'Загрузка вакансий...');

        const data = await window.apiRequest('/api/vacancies/my');
        const vacancies = data.vacancies || [];

        renderEmployerVacancies(vacancies);

        const messageElement = document.getElementById('employerVacanciesMessage');

        if (messageElement) {
            messageElement.textContent = '';
            messageElement.style.display = 'none';
        }
    } catch (error) {
        window.setMessage('employerVacanciesMessage', error.message, 'error');
    }
}

async function changeVacancyPublicationStatus(vacancyId, action) {
    const path = action === 'publish'
        ? `/api/vacancies/${vacancyId}/publish`
        : `/api/vacancies/${vacancyId}/unpublish`;

    await window.apiRequest(path, {
        method: 'PATCH'
    });

    await loadEmployerVacancies();
}

document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('employerVacanciesList');

    loadEmployerVacancies();

    if (!list) {
        return;
    }

    list.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-action][data-vacancy-id]');

        if (!button) {
            return;
        }

        try {
            const action = button.dataset.action;
            const vacancyId = button.dataset.vacancyId;

            const message = action === 'publish'
                ? 'Публикация вакансии...'
                : 'Снятие вакансии с публикации...';

            window.setMessage('employerVacanciesMessage', message);

            await changeVacancyPublicationStatus(vacancyId, action);

            const successMessage = action === 'publish'
                ? 'Вакансия опубликована.'
                : 'Вакансия снята с публикации.';

            window.setMessage('employerVacanciesMessage', successMessage, 'success');
        } catch (error) {
            window.setMessage('employerVacanciesMessage', error.message, 'error');
        }
    });
});