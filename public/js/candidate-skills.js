function getCandidateProfileFromResponse(data) {
    if (!data) {
        return null;
    }

    if (data.profile) {
        return data.profile;
    }

    if (data.candidateProfile) {
        return data.candidateProfile;
    }

    return null;
}

function createSkillCard(skill) {
    const chip = document.createElement('div');
    chip.className = 'skill-chip';

    const name = document.createElement('span');
    name.className = 'skill-chip__name';
    name.textContent = skill.name || 'Навык без названия';

    const deleteButton = document.createElement('button');
    deleteButton.className = 'skill-chip__delete';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Удалить';
    deleteButton.dataset.skillId = skill.id;

    chip.appendChild(name);
    chip.appendChild(deleteButton);

    return chip;
}

function renderCandidateSkills(skills) {
    const list = document.getElementById('candidateSkillsList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    list.className = 'skill-list';

    if (!Array.isArray(skills) || skills.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Навыки пока не добавлены.';

        list.appendChild(message);
        return;
    }

    skills.forEach((skill) => {
        list.appendChild(createSkillCard(skill));
    });
}

async function loadCandidateSkills() {
    try {
        const user = await window.requireAuth('candidate');

        if (!user) {
            return;
        }

        window.setMessage('candidateSkillsMessage', 'Загрузка навыков...');

        const data = await window.apiRequest('/api/candidate-profile/me');
        const profile = getCandidateProfileFromResponse(data);

        if (!profile) {
            window.setMessage(
                'candidateSkillsMessage',
                'Сначала создайте профиль соискателя, затем добавьте навыки.',
                'error'
            );
            return;
        }

        renderCandidateSkills(profile.skills || []);
        window.setMessage('candidateSkillsMessage', '');
    } catch (error) {
        if (error.message.includes('Candidate profile not found')) {
            window.setMessage(
                'candidateSkillsMessage',
                'Сначала создайте профиль соискателя, затем добавьте навыки.',
                'error'
            );
            return;
        }

        window.setMessage('candidateSkillsMessage', error.message, 'error');
    }
}

async function addCandidateSkill(form) {
    const formData = new FormData(form);
    const name = String(formData.get('skillName') || '').trim();

    if (!name) {
        window.setMessage('candidateSkillsMessage', 'Введите название навыка.', 'error');
        return;
    }

    await window.apiRequest('/api/candidate-profile/me/skills', {
        method: 'POST',
        body: {
            name
        }
    });

    form.reset();

    await loadCandidateSkills();
}

async function removeCandidateSkill(skillId) {
    await window.apiRequest(`/api/candidate-profile/me/skills/${skillId}`, {
        method: 'DELETE'
    });

    await loadCandidateSkills();
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('candidateSkillForm');
    const list = document.getElementById('candidateSkillsList');

    loadCandidateSkills();

    if (form) {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            try {
                window.setMessage('candidateSkillsMessage', 'Добавление навыка...');

                await addCandidateSkill(form);

                window.setMessage('candidateSkillsMessage', 'Навык добавлен.', 'success');
            } catch (error) {
                window.setMessage('candidateSkillsMessage', error.message, 'error');
            }
        });
    }

    if (list) {
        list.addEventListener('click', async (event) => {
            const button = event.target.closest('button[data-skill-id]');

            if (!button) {
                return;
            }

            try {
                window.setMessage('candidateSkillsMessage', 'Удаление навыка...');

                await removeCandidateSkill(button.dataset.skillId);

                window.setMessage('candidateSkillsMessage', 'Навык удалён.', 'success');
            } catch (error) {
                window.setMessage('candidateSkillsMessage', error.message, 'error');
            }
        });
    }
});