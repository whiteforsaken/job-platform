function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML;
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

function getSkillsTagsHtml(vacancy) {
    if (!Array.isArray(vacancy.skills) || vacancy.skills.length === 0) {
        return '<span class="tag">Навыки не указаны</span>';
    }

    return vacancy.skills
        .map((skill) => `<span class="tag">${escapeHtml(skill.name || skill)}</span>`)
        .join('');
}

function createVacancyCard(vacancy) {
    const card = document.createElement('article');
    card.className = 'card';

    const employmentType = getVacancyField(vacancy, 'employmentType', 'employment_type');
    const workFormat = getVacancyField(vacancy, 'workFormat', 'work_format');

    card.innerHTML = `
        <h2 class="card__title">${escapeHtml(vacancy.title || 'Без названия')}</h2>

                <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Компания:</span>
                <span>${escapeHtml(getCompanyName(vacancy))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Специализация:</span>
                <span>${escapeHtml(vacancy.specialization || 'Не указана')}</span>
            </div>
        </div>

        <div class="meta-list">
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
        </div>

        <div class="tag-list">
            ${getSkillsTagsHtml(vacancy)}
        </div>

        <div class="card__actions">
            <a class="button" href="/vacancies/${encodeURIComponent(vacancy.id)}">Подробнее</a>
        </div>
    `;

    return card;
}

function buildVacanciesQuery(form) {
    const formData = new FormData(form);
    const params = new URLSearchParams();

    ['q', 'skill', 'specialization', 'work_format', 'employment_type'].forEach((field) => {
        const value = formData.get(field);

        if (value) {
            params.append(field, value);
        }
    });

    const queryString = params.toString();

    return queryString ? `/api/vacancies?${queryString}` : '/api/vacancies';
}

async function loadVacancies(path = '/api/vacancies') {
    const list = document.getElementById('vacanciesList');

    if (!list) {
        return;
    }

    try {
        window.setMessage('vacanciesMessage', 'Загрузка вакансий...');

        const data = await window.apiRequest(path);
        const vacancies = data.vacancies || [];

        list.innerHTML = '';

        if (vacancies.length === 0) {
            window.setMessage('vacanciesMessage', 'Вакансии не найдены.', 'success');
            return;
        }

        window.setMessage('vacanciesMessage', `Найдено вакансий: ${vacancies.length}`, 'success');

        vacancies.forEach((vacancy) => {
            list.appendChild(createVacancyCard(vacancy));
        });
    } catch (error) {
        list.innerHTML = '';
        window.setMessage('vacanciesMessage', error.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('vacanciesFilterForm');

    loadVacancies();

    if (!form) {
        return;
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const path = buildVacanciesQuery(form);

        loadVacancies(path);
    });

    form.addEventListener('reset', () => {
        setTimeout(() => {
            loadVacancies();
        }, 0);
    });
});