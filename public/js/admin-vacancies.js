function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML;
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

function getVacancyField(vacancy, camelCaseName, snakeCaseName) {
    return vacancy[camelCaseName] || vacancy[snakeCaseName] || '';
}

function getCompanyName(vacancy) {
    if (vacancy.company && vacancy.company.name) {
        return vacancy.company.name;
    }

    return 'Компания не указана';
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

function createAdminVacancyCard(vacancy) {
    const card = document.createElement('article');
    card.className = 'card';

    const employmentType = getVacancyField(vacancy, 'employmentType', 'employment_type');
    const workFormat = getVacancyField(vacancy, 'workFormat', 'work_format');

    const unpublishButton = vacancy.status === 'published'
        ? `<button class="button button_secondary" type="button" data-action="unpublish" data-vacancy-id="${encodeURIComponent(vacancy.id)}">Снять с публикации</button>`
        : '<button class="button button_secondary" type="button" disabled>Не опубликована</button>';

    card.innerHTML = `
        <h3 class="card__title">${escapeHtml(vacancy.title || 'Без названия')}</h3>

        <div class="tag-list">
            <span class="tag">${escapeHtml(vacancy.specialization || 'Специализация не указана')}</span>
        </div>

        <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Компания:</span>
                <span>${escapeHtml(getCompanyName(vacancy))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Статус:</span>
                <span>${escapeHtml(getStatusText(vacancy.status))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Зарплата:</span>
                <span>${escapeHtml(vacancy.salary || 'Не указана')}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Формат:</span>
                <span>${escapeHtml(getWorkFormatLabel(workFormat))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Занятость:</span>
                <span>${escapeHtml(getEmploymentTypeLabel(employmentType))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">ID:</span>
                <span>${escapeHtml(vacancy.id)}</span>
            </div>
        </div>

        <div class="card__actions">
            ${unpublishButton}
            <button class="button button_secondary" type="button" data-action="delete" data-vacancy-id="${encodeURIComponent(vacancy.id)}">
                Удалить
            </button>
        </div>
    `;

    return card;
}

function renderAdminVacancies(vacancies) {
    const list = document.getElementById('adminVacanciesList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(vacancies) || vacancies.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Вакансии не найдены.';

        list.appendChild(message);
        return;
    }

    vacancies.forEach((vacancy) => {
        list.appendChild(createAdminVacancyCard(vacancy));
    });
}

async function loadAdminVacancies() {
    try {
        const user = await window.requireAuth('admin');

        if (!user) {
            return;
        }

        window.setMessage('adminVacanciesMessage', 'Загрузка вакансий...');

        const data = await window.apiRequest('/api/admin/vacancies');
        const vacancies = data.vacancies || [];

        renderAdminVacancies(vacancies);

        window.setMessage(
            'adminVacanciesMessage',
            `Всего вакансий: ${vacancies.length}`,
            'success'
        );
    } catch (error) {
        window.setMessage('adminVacanciesMessage', error.message, 'error');
    }
}

async function unpublishVacancy(vacancyId) {
    await window.apiRequest(`/api/vacancies/${vacancyId}/unpublish`, {
        method: 'PATCH'
    });

    await loadAdminVacancies();
}

async function deleteVacancy(vacancyId) {
    await window.apiRequest(`/api/admin/vacancies/${vacancyId}`, {
        method: 'DELETE'
    });

    await loadAdminVacancies();
}

document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('adminVacanciesList');

    loadAdminVacancies();

    if (!list) {
        return;
    }

    list.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-action][data-vacancy-id]');

        if (!button) {
            return;
        }

        const action = button.dataset.action;
        const vacancyId = button.dataset.vacancyId;

        try {
            if (action === 'unpublish') {
                window.setMessage('adminVacanciesMessage', 'Снятие вакансии с публикации...');

                await unpublishVacancy(vacancyId);

                window.setMessage('adminVacanciesMessage', 'Вакансия снята с публикации.', 'success');
                return;
            }

            if (action === 'delete') {
                const confirmed = window.confirm('Удалить вакансию? Это действие нельзя отменить.');

                if (!confirmed) {
                    return;
                }

                window.setMessage('adminVacanciesMessage', 'Удаление вакансии...');

                await deleteVacancy(vacancyId);

                window.setMessage('adminVacanciesMessage', 'Вакансия удалена.', 'success');
            }
        } catch (error) {
            window.setMessage('adminVacanciesMessage', error.message, 'error');
        }
    });
});


