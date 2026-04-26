function getCandidateProfileIdFromUrl() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1];
}

function setText(elementId, value, fallback = 'Не указано') {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    element.textContent = value || fallback;
}

function getCandidateName(profile) {
    if (profile.user && profile.user.fullName) {
        return profile.user.fullName;
    }

    return 'Имя не указано';
}

function getGithubLink(profile) {
    return profile.githubLink || profile.github_link || '';
}

function renderGithub(profile) {
    const element = document.getElementById('candidateProfileGithub');
    const githubLink = getGithubLink(profile);

    if (!element) {
        return;
    }

    if (!githubLink) {
        element.textContent = 'Не указан';
        return;
    }

    element.innerHTML = `
        <a href="${githubLink}" target="_blank" rel="noopener noreferrer">
            Открыть GitHub
        </a>
    `;
}

function renderSkills(profile) {
    const element = document.getElementById('candidateProfileSkills');

    if (!element) {
        return;
    }

    const skills = Array.isArray(profile.skills) ? profile.skills : [];

    if (skills.length === 0) {
        element.innerHTML = '<span class="tag">Навыки не указаны</span>';
        return;
    }

    element.innerHTML = skills
        .map((skill) => `<span class="tag">${skill.name || skill}</span>`)
        .join('');
}

function renderCandidateProfile(profile) {
    const candidateName = getCandidateName(profile);
    const specialization = profile.specialization || 'Специализация не указана';

    setText('candidateProfileName', candidateName);
    setText('candidateProfileSpecialization', specialization);
    setText('candidateProfileFullName', candidateName);
    setText('candidateProfileSpecializationInfo', specialization);
    setText('candidateProfileAbout', profile.about || 'Описание профиля не указано.');

    renderGithub(profile);
    renderSkills(profile);
}

async function loadCandidateProfile() {
    const profileId = getCandidateProfileIdFromUrl();

    try {
        const user = await window.requireAuth('employer');

        if (!user) {
            return;
        }

        window.setMessage('candidateProfileMessage', 'Загрузка профиля кандидата...');

        const data = await window.apiRequest(`/api/candidate-profile/${profileId}`);
        const profile = data.profile || data;

        renderCandidateProfile(profile);
        window.setMessage('candidateProfileMessage', '');
    } catch (error) {
        window.setMessage('candidateProfileMessage', error.message, 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadCandidateProfile();
});