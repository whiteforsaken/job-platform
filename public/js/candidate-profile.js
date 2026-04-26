let currentCandidateProfileId = null;

function getCandidateProfileFromResponse(data) {
    if (!data) {
        return null;
    }

    if (data.candidateProfile) {
        return data.candidateProfile;
    }

    if (data.profile) {
        return data.profile;
    }

    if (data.id) {
        return data;
    }

    return null;
}

function fillCandidateProfileForm(profile) {
    const specializationInput = document.getElementById('specialization');
    const aboutInput = document.getElementById('about');
    const githubLinkInput = document.getElementById('githubLink');

    if (!profile) {
        return;
    }

    currentCandidateProfileId = profile.id;

    specializationInput.value = profile.specialization || '';
    aboutInput.value = profile.about || '';
    githubLinkInput.value = profile.githubLink || profile.github_link || '';
}

async function loadCandidateProfile() {
    try {
        await window.requireAuth('candidate');

        window.setMessage('candidateProfileMessage', 'Загрузка профиля...');

        const data = await window.apiRequest('/api/candidate-profile/me');
        const profile = getCandidateProfileFromResponse(data);

        if (!profile) {
            window.setMessage(
                'candidateProfileMessage',
                'Профиль ещё не создан. Заполните форму и сохраните данные.'
            );
            return;
        }

        fillCandidateProfileForm(profile);
    } catch (error) {
        if (error.message.includes('not found') || error.message.includes('не найден')) {
            window.setMessage(
                'candidateProfileMessage',
                'Профиль ещё не создан. Заполните форму и сохраните данные.'
            );
            return;
        }

        window.setMessage('candidateProfileMessage', error.message, 'error');
    }
}

async function saveCandidateProfile(form) {
    const formData = new FormData(form);

    const body = {
        specialization: formData.get('specialization'),
        about: formData.get('about'),
        githubLink: formData.get('githubLink')
    };

    const path = currentCandidateProfileId
        ? `/api/candidate-profile/${currentCandidateProfileId}`
        : '/api/candidate-profile';

    const method = currentCandidateProfileId ? 'PUT' : 'POST';

    const data = await window.apiRequest(path, {
        method,
        body
    });

    const profile = getCandidateProfileFromResponse(data);

    if (profile) {
        fillCandidateProfileForm(profile);
    }

    return profile;
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('candidateProfileForm');

    loadCandidateProfile();

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        try {
            window.setMessage('candidateProfileMessage', 'Сохранение профиля...');

            await saveCandidateProfile(form);

            window.setMessage('candidateProfileMessage', 'Профиль сохранён.', 'success');
        } catch (error) {
            window.setMessage('candidateProfileMessage', error.message, 'error');
        }
    });
});