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


function buildCandidatesQuery(form) {
    const formData = new FormData(form);
    const params = new URLSearchParams();

    const specialization = String(formData.get('specialization') || '').trim();
    const skill = String(formData.get('skill') || '').trim();

    if (specialization) {
        params.append('specialization', specialization);
    }

    if (skill) {
        params.append('skill', skill);
    }

    const queryString = params.toString();

    return queryString
        ? `/api/candidate-profile?${queryString}`
        : '/api/candidate-profile';
}

function getCandidateName(profile) {
    if (profile.user && profile.user.fullName) {
        return profile.user.fullName;
    }

    return 'Имя не указано';
}

function getCandidateSkills(profile) {
    if (!Array.isArray(profile.skills)) {
        return [];
    }

    return profile.skills;
}

function getCandidateSkillsHtml(profile) {
    const skills = getCandidateSkills(profile);

    if (skills.length === 0) {
        return '<span class="tag">Навыки не указаны</span>';
    }

    return skills
        .map((skill) => `<span class="tag">${escapeHtml(skill.name || skill)}</span>`)
        .join('');
}

function createCandidateCard(profile) {
    const card = document.createElement('article');
    card.className = 'card';

    const specialization = profile.specialization || 'Специализация не указана';
    const about = profile.about || 'Описание профиля не указано.';
    const githubLink = getSafeUrl(profile.githubLink || profile.github_link || '');

    card.innerHTML = `
        <h3 class="card__title">${escapeHtml(getCandidateName(profile))}</h3>

        <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Специализация:</span>
                <span>${escapeHtml(specialization)}</span>
            </div>
        </div>

        <div class="candidate-summary">
            <h4 class="candidate-summary__title">О кандидате</h4>
            <p>${escapeHtml(about)}</p>
        </div>

        <div class="candidate-summary">
            <h4 class="candidate-summary__title">Навыки кандидата</h4>
            <div class="tag-list">
                ${getCandidateSkillsHtml(profile)}
            </div>
        </div>

                <div class="card__actions">
            <a class="button" href="/employer/candidates/${encodeURIComponent(profile.id)}">
                Открыть профиль
            </a>

            ${githubLink ? `
                <a class="button button_secondary" href="${escapeHtml(githubLink)}" target="_blank" rel="noopener noreferrer">
                    Открыть GitHub
                </a>
            ` : ''}
        </div>
    `;

    return card;
}

function renderCandidates(profiles) {
    const list = document.getElementById('employerCandidatesList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(profiles) || profiles.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Кандидаты не найдены. Попробуйте изменить специализацию или навык.';

        list.appendChild(message);
        return;
    }

    profiles.forEach((profile) => {
        list.appendChild(createCandidateCard(profile));
    });
}

async function loadCandidates(path = '/api/candidate-profile') {
    try {
        const user = await window.requireAuth('employer');

        if (!user) {
            return;
        }

        window.setMessage('employerCandidatesMessage', 'Загрузка кандидатов...');

        const data = await window.apiRequest(path);
        const profiles = data.profiles || [];

        renderCandidates(profiles);

        window.setMessage(
            'employerCandidatesMessage',
            `Найдено кандидатов: ${profiles.length}`,
            'success'
        );
    } catch (error) {
        window.setMessage('employerCandidatesMessage', error.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('employerCandidatesFilterForm');

    loadCandidates();

    if (!form) {
        return;
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const path = buildCandidatesQuery(form);

        loadCandidates(path);
    });

    form.addEventListener('reset', () => {
        setTimeout(() => {
            loadCandidates();
        }, 0);
    });
});