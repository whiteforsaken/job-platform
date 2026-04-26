function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML;
}


function getVacancyFromFavorite(favorite) {
    if (!favorite) {
        return null;
    }

    if (favorite.vacancy) {
        return favorite.vacancy;
    }

    if (favorite.Vacancy) {
        return favorite.Vacancy;
    }

    return null;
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

function createFavoriteCard(favorite) {
    const vacancy = getVacancyFromFavorite(favorite);

    const card = document.createElement('article');
    card.className = 'card';

    if (!vacancy) {
        card.innerHTML = `
            <h3>Вакансия недоступна</h3>
            <p>Данные вакансии не найдены.</p>
        `;

        return card;
    }

    const employmentType = getVacancyField(vacancy, 'employmentType', 'employment_type');
    const workFormat = getVacancyField(vacancy, 'workFormat', 'work_format');

    card.innerHTML = `
        <h3 class="card__title">${escapeHtml(vacancy.title || 'Без названия')}</h3>

        <p class="card__text">${escapeHtml(getCompanyName(vacancy))}</p>

        <div class="tag-list">
            <span class="tag">${escapeHtml(vacancy.specialization || 'Специализация не указана')}</span>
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

        <div class="card__actions">
            <a class="button" href="/vacancies/${encodeURIComponent(vacancy.id)}">Подробнее</a>
            <button class="button button_secondary" type="button" data-vacancy-id="${encodeURIComponent(vacancy.id)}">
                Удалить из избранного
            </button>
        </div>
    `;

    return card;
}

function renderFavorites(favorites) {
    const list = document.getElementById('candidateFavoritesList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(favorites) || favorites.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Избранных вакансий пока нет. Перейдите к списку вакансий и сохраните интересные предложения.';

        list.appendChild(message);
        return;
    }

    favorites.forEach((favorite) => {
        list.appendChild(createFavoriteCard(favorite));
    });
}

async function loadFavorites() {
    try {
        const user = await window.requireAuth('candidate');

        if (!user) {
            return;
        }

        window.setMessage('candidateFavoritesMessage', 'Загрузка избранных вакансий...');

        const data = await window.apiRequest('/api/favorites');
        const favorites = data.favorites || [];

        renderFavorites(favorites);

        const messageElement = document.getElementById('candidateFavoritesMessage');

        if (messageElement) {
            messageElement.textContent = '';
            messageElement.style.display = 'none';
        }
    } catch (error) {
        window.setMessage('candidateFavoritesMessage', error.message, 'error');
    }
}

async function removeFavorite(vacancyId) {
    await window.apiRequest(`/api/favorites/${vacancyId}`, {
        method: 'DELETE'
    });

    await loadFavorites();
}

document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('candidateFavoritesList');

    loadFavorites();

    if (!list) {
        return;
    }

    list.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-vacancy-id]');

        if (!button) {
            return;
        }

        try {
            window.setMessage('candidateFavoritesMessage', 'Удаление вакансии из избранного...');

            await removeFavorite(button.dataset.vacancyId);

            window.setMessage('candidateFavoritesMessage', 'Вакансия удалена из избранного.', 'success');
        } catch (error) {
            window.setMessage('candidateFavoritesMessage', error.message, 'error');
        }
    });
});