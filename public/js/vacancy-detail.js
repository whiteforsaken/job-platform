function getVacancyIdFromUrl() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1];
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

function getSkillsText(vacancy) {
    if (!Array.isArray(vacancy.skills) || vacancy.skills.length === 0) {
        return 'Навыки не указаны';
    }

    return vacancy.skills
        .map((skill) => skill.name || skill)
        .join(', ');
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

function getActionErrorMessage(error) {
    if (error.message === 'Authentication required') {
        return 'Для отклика или добавления в избранное войдите как соискатель.';
    }

    return error.message || 'Не удалось выполнить действие.';
}

function setText(elementId, value) {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    element.textContent = value || 'Не указано';
}

function renderVacancy(vacancy) {
    const employmentType = getVacancyField(vacancy, 'employmentType', 'employment_type');
    const workFormat = getVacancyField(vacancy, 'workFormat', 'work_format');

    setText('vacancyTitle', vacancy.title || 'Вакансия');
    setText('vacancyCompany', getCompanyName(vacancy));
    setText('vacancySpecialization', vacancy.specialization);
    setText('vacancyDescription', vacancy.description);
    setText('vacancyRequirements', vacancy.requirements);
    setText('vacancySalary', vacancy.salary);
    setText('vacancyLocation', vacancy.location);
    setText('vacancyEmploymentType', getEmploymentTypeLabel(employmentType));
    setText('vacancyWorkFormat', getWorkFormatLabel(workFormat));
    setText('vacancySkills', getSkillsText(vacancy));
}

function renderVacancyActions() {
    const actions = document.getElementById('vacancyActions');

    if (!actions) {
        return;
    }

    actions.innerHTML = `
        <div class="inline-actions">
            <button class="button" type="button" id="createApplicationButton">Откликнуться</button>
            <button class="button button_secondary" type="button" id="addFavoriteButton">В избранное</button>
            <div class="message vacancy-action-message" id="vacancyActionMessage"></div>
        </div>
    `;
}

async function loadVacancyDetail() {
    const vacancyId = getVacancyIdFromUrl();

    try {
        window.setMessage('vacancyMessage', 'Загрузка вакансии...');

        const data = await window.apiRequest(`/api/vacancies/${vacancyId}`);
        const vacancy = data.vacancy || data;

        renderVacancy(vacancy);
        renderVacancyActions();

        window.setMessage('vacancyMessage', '');
    } catch (error) {
        window.setMessage('vacancyMessage', error.message, 'error');
    }
}

async function createApplicationForCurrentVacancy() {
    const vacancyId = getVacancyIdFromUrl();

    try {
        window.setMessage('vacancyActionMessage', 'Отправка отклика...');

        await window.apiRequest('/api/applications', {
            method: 'POST',
            body: {
                vacancyId
            }
        });

        window.setMessage(
            'vacancyActionMessage',
            'Отклик отправлен. Посмотреть статус можно в кабинете соискателя.',
            'success'
        );
    } catch (error) {
        window.setMessage('vacancyActionMessage', getActionErrorMessage(error), 'error');
    }
}

async function addCurrentVacancyToFavorites() {
    const vacancyId = getVacancyIdFromUrl();

    try {
        window.setMessage('vacancyActionMessage', 'Сохранение вакансии в избранное...');

        await window.apiRequest(`/api/favorites/${vacancyId}`, {
            method: 'POST'
        });

        window.setMessage(
            'vacancyActionMessage',
            'Вакансия добавлена в избранное. Посмотреть её можно в кабинете соискателя.',
            'success'
        );
    } catch (error) {
        window.setMessage('vacancyActionMessage', getActionErrorMessage(error), 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadVacancyDetail();

    document.addEventListener('click', (event) => {
        const favoriteButton = event.target.closest('#addFavoriteButton');

        if (favoriteButton) {
            addCurrentVacancyToFavorites();
            return;
        }

        const applicationButton = event.target.closest('#createApplicationButton');

        if (applicationButton) {
            createApplicationForCurrentVacancy();
        }
    });
});

