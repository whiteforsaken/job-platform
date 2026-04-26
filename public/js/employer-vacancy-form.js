function getVacancyIdFromUrl() {
    const match = window.location.pathname.match(/\/employer\/vacancies\/(\d+)\/edit/);

    if (!match) {
        return null;
    }

    return match[1];
}

function isEditMode() {
    return Boolean(getVacancyIdFromUrl());
}

function getVacancyFormBody(form) {
    const formData = new FormData(form);

    return {
        title: formData.get('title'),
        specialization: formData.get('specialization'),
        description: formData.get('description'),
        requirements: formData.get('requirements'),
        salary: formData.get('salary'),
        location: formData.get('location'),
        employmentType: formData.get('employmentType'),
        workFormat: formData.get('workFormat')
    };
}

function fillVacancyForm(vacancy) {
    document.getElementById('title').value = vacancy.title || '';
    document.getElementById('specialization').value = vacancy.specialization || '';
    document.getElementById('description').value = vacancy.description || '';
    document.getElementById('requirements').value = vacancy.requirements || '';
    document.getElementById('salary').value = vacancy.salary || '';
    document.getElementById('location').value = vacancy.location || '';
    document.getElementById('employmentType').value = vacancy.employmentType || vacancy.employment_type || 'full_time';
    document.getElementById('workFormat').value = vacancy.workFormat || vacancy.work_format || 'office';
}

function renderVacancySkills(skills) {
    const list = document.getElementById('vacancySkillsList');

    if (!list) {
        return;
    }

    list.innerHTML = '';
    list.className = 'skill-list';

    if (!Array.isArray(skills) || skills.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Навыки вакансии пока не добавлены.';

        list.appendChild(message);
        return;
    }

    skills.forEach((skill) => {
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

        list.appendChild(chip);
    });
}

function showVacancySkillsSection() {
    const section = document.getElementById('vacancySkillsSection');

    if (section) {
        section.hidden = false;
    }
}

async function reloadVacancySkills() {
    const vacancyId = getVacancyIdFromUrl();

    if (!vacancyId) {
        return;
    }

    const data = await window.apiRequest('/api/vacancies/my');
    const vacancies = data.vacancies || [];
    const vacancy = vacancies.find((item) => String(item.id) === String(vacancyId));

    if (!vacancy) {
        window.setMessage('vacancySkillsMessage', 'Вакансия не найдена.', 'error');
        return;
    }

    renderVacancySkills(vacancy.skills || []);
}

async function addVacancySkill(form) {
    const vacancyId = getVacancyIdFromUrl();
    const formData = new FormData(form);
    const name = String(formData.get('vacancySkillName') || '').trim();

    if (!vacancyId) {
        window.setMessage('vacancySkillsMessage', 'Сначала сохраните вакансию.', 'error');
        return;
    }

    if (!name) {
        window.setMessage('vacancySkillsMessage', 'Введите название навыка.', 'error');
        return;
    }

    await window.apiRequest(`/api/vacancies/my/${vacancyId}/skills`, {
        method: 'POST',
        body: {
            name
        }
    });

    form.reset();

    await reloadVacancySkills();
}

async function removeVacancySkill(skillId) {
    const vacancyId = getVacancyIdFromUrl();

    if (!vacancyId) {
        return;
    }

    await window.apiRequest(`/api/vacancies/my/${vacancyId}/skills/${skillId}`, {
        method: 'DELETE'
    });

    await reloadVacancySkills();
}

async function loadVacancyForEdit() {
    const vacancyId = getVacancyIdFromUrl();

    if (!vacancyId) {
        return;
    }

    window.setMessage('employerVacancyFormMessage', 'Загрузка вакансии...');

    const data = await window.apiRequest('/api/vacancies/my');
    const vacancies = data.vacancies || [];
    const vacancy = vacancies.find((item) => String(item.id) === String(vacancyId));

    if (!vacancy) {
        window.setMessage('employerVacancyFormMessage', 'Вакансия не найдена среди ваших вакансий.', 'error');
        return;
    }

    fillVacancyForm(vacancy);
    showVacancySkillsSection();
    renderVacancySkills(vacancy.skills || []);
    window.setMessage('employerVacancyFormMessage', '');
}

async function saveVacancy(form) {
    const vacancyId = getVacancyIdFromUrl();
    const body = getVacancyFormBody(form);

    const path = vacancyId
        ? `/api/vacancies/${vacancyId}`
        : '/api/vacancies';

    const method = vacancyId ? 'PUT' : 'POST';

    const data = await window.apiRequest(path, {
        method,
        body
    });

    return data.vacancy || data;
}

document.addEventListener('DOMContentLoaded', async () => {
    const form = document.getElementById('employerVacancyForm');
    const title = document.getElementById('vacancyFormTitle');

    const user = await window.requireAuth('employer');

    if (!user) {
        return;
    }

    if (title && isEditMode()) {
        title.textContent = 'Редактирование вакансии';
    }

    if (isEditMode()) {
        await loadVacancyForEdit();
    }

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        try {
            window.setMessage('employerVacancyFormMessage', 'Сохранение вакансии...');

            const vacancy = await saveVacancy(form);

            if (!isEditMode() && vacancy && vacancy.id) {
                window.location.href = `/employer/vacancies/${encodeURIComponent(vacancy.id)}/edit`;
                return;
            }

            window.setMessage(
                'employerVacancyFormMessage',
                'Вакансия сохранена.',
                'success'
            );
        } catch (error) {
            window.setMessage('employerVacancyFormMessage', error.message, 'error');
        }
    });
    const skillForm = document.getElementById('vacancySkillForm');
    const skillsList = document.getElementById('vacancySkillsList');

    if (skillForm) {
        skillForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            try {
                window.setMessage('vacancySkillsMessage', 'Добавление навыка...');

                await addVacancySkill(skillForm);

                window.setMessage('vacancySkillsMessage', 'Навык добавлен.', 'success');
            } catch (error) {
                const message = error.message === 'Skill already added to vacancy'
                    ? 'Этот навык уже добавлен к вакансии.'
                    : error.message;

                window.setMessage('vacancySkillsMessage', message, 'error');
            }
        });
    }

    if (skillsList) {
        skillsList.addEventListener('click', async (event) => {
            const button = event.target.closest('button[data-skill-id]');

            if (!button) {
                return;
            }

            try {
                window.setMessage('vacancySkillsMessage', 'Удаление навыка...');

                await removeVacancySkill(button.dataset.skillId);

                window.setMessage('vacancySkillsMessage', 'Навык удалён.', 'success');
            } catch (error) {
                window.setMessage('vacancySkillsMessage', error.message, 'error');
            }
        });
    }
});
