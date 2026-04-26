function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML;
}

function getSafeUrl(value) {
    if (!value) {
        return '';
    }

    try {
        const url = new URL(value, window.location.origin);

        if (url.protocol === 'http:' || url.protocol === 'https:') {
            return url.href;
        }

        return '';
    } catch (error) {
        return '';
    }
}


function getVacancyIdFromUrl() {
    const parts = window.location.pathname.split('/');
    const vacancyIndex = parts.indexOf('vacancies');

    if (vacancyIndex === -1 || !parts[vacancyIndex + 1]) {
        return null;
    }

    return parts[vacancyIndex + 1];
}

function getStatusText(status) {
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

function getCandidateName(application) {
    const profile = application.candidateProfile || application.CandidateProfile;

    if (profile && profile.user && profile.user.fullName) {
        return profile.user.fullName;
    }

    return 'Имя не указано';
}

function getCandidateProfile(application) {
    return application.candidateProfile || application.CandidateProfile || null;
}

function getSkillsText(profile) {
    if (!profile || !Array.isArray(profile.skills) || profile.skills.length === 0) {
        return 'Навыки не указаны';
    }

    return profile.skills
        .map((skill) => skill.name || skill)
        .join(', ');
}

function getApplicationDate(application) {
    const rawDate = application.createdAt || application.created_at;

    if (!rawDate) {
        return 'Дата не указана';
    }

    return new Date(rawDate).toLocaleString('ru-RU');
}

function createApplicationCard(application) {
    const profile = getCandidateProfile(application);

    const card = document.createElement('article');
    card.className = 'card';

    const specialization = profile && profile.specialization
        ? profile.specialization
        : 'Специализация не указана';

    const about = profile && profile.about
        ? profile.about
        : 'Описание профиля не указано.';

    const githubLink = getSafeUrl(
        profile && profile.githubLink
            ? profile.githubLink
            : profile && profile.github_link
                ? profile.github_link
                : ''
    );

    const skills = profile && Array.isArray(profile.skills)
        ? profile.skills
        : [];

    const skillsHtml = skills.length > 0
        ? skills
            .map((skill) => `<span class="tag">${escapeHtml(skill.name || skill)}</span>`)
            .join('')
        : '<span class="tag">Навыки не указаны</span>';

    card.innerHTML = `
        <h3 class="card__title">${escapeHtml(getCandidateName(application))}</h3>

        <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Специализация:</span>
                <span>${escapeHtml(specialization)}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Дата отклика:</span>
                <span>${escapeHtml(getApplicationDate(application))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Статус:</span>
                <span>${escapeHtml(getStatusText(application.status))}</span>
            </div>
        </div>

        <div class="candidate-summary">
            <h4 class="candidate-summary__title">О кандидате</h4>
            <p>${escapeHtml(about)}</p>
        </div>

        <div class="candidate-summary">
            <h4 class="candidate-summary__title">Навыки кандидата</h4>
            <div class="tag-list">
                ${skillsHtml}
            </div>
        </div>

        <div class="application-status-control">
            <label for="status-${encodeURIComponent(application.id)}">Изменить статус</label>
            <select id="status-${encodeURIComponent(application.id)}" data-application-id="${encodeURIComponent(application.id)}">
                <option value="new" ${application.status === 'new' ? 'selected' : ''}>Новый отклик</option>
                <option value="in_review" ${application.status === 'in_review' ? 'selected' : ''}>На рассмотрении</option>
                <option value="accepted" ${application.status === 'accepted' ? 'selected' : ''}>Принят</option>
                <option value="rejected" ${application.status === 'rejected' ? 'selected' : ''}>Отклонён</option>
            </select>
        </div>

        <div class="card__actions">
            <button class="button" type="button" data-save-status="${encodeURIComponent(application.id)}">
                Сохранить статус
            </button>

            ${githubLink ? `<a class="button button_secondary" href="${escapeHtml(githubLink)}" target="_blank" rel="noopener noreferrer">Открыть GitHub</a>` : ''}
        </div>
    `;

    return card;
}

function renderApplications(applications) {
    const list = document.getElementById('employerApplicationsList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(applications) || applications.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Откликов на эту вакансию пока нет. Когда кандидаты начнут откликаться, они появятся здесь.';

        list.appendChild(message);
        return;
    }

    applications.forEach((application) => {
        list.appendChild(createApplicationCard(application));
    });
}

async function loadEmployerApplications() {
    try {
        const user = await window.requireAuth('employer');

        if (!user) {
            return;
        }

        const vacancyId = getVacancyIdFromUrl();

        if (!vacancyId) {
            window.setMessage('employerApplicationsMessage', 'Не удалось определить вакансию.', 'error');
            return;
        }

        window.setMessage('employerApplicationsMessage', 'Загрузка откликов...');

        const data = await window.apiRequest(`/api/vacancies/${vacancyId}/applications`);
        const applications = data.applications || [];

        renderApplications(applications);

        const messageElement = document.getElementById('employerApplicationsMessage');

        if (messageElement) {
            messageElement.textContent = '';
            messageElement.style.display = 'none';
        }
    } catch (error) {
        window.setMessage('employerApplicationsMessage', error.message, 'error');
    }
}

async function updateApplicationStatus(applicationId, status) {
    await window.apiRequest(`/api/applications/${applicationId}/status`, {
        method: 'PATCH',
        body: {
            status
        }
    });

    await loadEmployerApplications();
}

document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('employerApplicationsList');

    loadEmployerApplications();

    if (!list) {
        return;
    }

    list.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-save-status]');

        if (!button) {
            return;
        }

        const applicationId = button.dataset.saveStatus;
        const select = document.querySelector(`select[data-application-id="${applicationId}"]`);

        if (!select) {
            return;
        }

        try {
            window.setMessage('employerApplicationsMessage', 'Сохранение статуса отклика...');

            await updateApplicationStatus(applicationId, select.value);

            window.setMessage('employerApplicationsMessage', 'Статус отклика сохранён.', 'success');
        } catch (error) {
            window.setMessage('employerApplicationsMessage', error.message, 'error');
        }
    });
});

