let currentCompanyId = null;

function getCompanyFromResponse(data) {
    if (!data) {
        return null;
    }

    if (data.company) {
        return data.company;
    }

    if (data.id) {
        return data;
    }

    return null;
}

function fillCompanyForm(company) {
    if (!company) {
        return;
    }

    currentCompanyId = company.id;

    document.getElementById('name').value = company.name || '';
    document.getElementById('description').value = company.description || '';
    document.getElementById('website').value = company.website || '';
}

async function loadCompany() {
    try {
        const user = await window.requireAuth('employer');

        if (!user) {
            return;
        }

        window.setMessage('employerCompanyMessage', 'Загрузка компании...');

        const data = await window.apiRequest('/api/companies/my');
        const company = getCompanyFromResponse(data);

        if (!company) {
            window.setMessage(
                'employerCompanyMessage',
                'Компания ещё не создана. Заполните форму и сохраните данные.'
            );
            return;
        }

        fillCompanyForm(company);
        window.setMessage('employerCompanyMessage', '');
    } catch (error) {
        if (error.message.includes('Company profile not found')) {
            window.setMessage(
                'employerCompanyMessage',
                'Компания ещё не создана. Заполните форму и сохраните данные.'
            );
            return;
        }

        window.setMessage('employerCompanyMessage', error.message, 'error');
    }
}

async function saveCompany(form) {
    const formData = new FormData(form);

    const body = {
        name: formData.get('name'),
        description: formData.get('description'),
        website: formData.get('website')
    };

    const path = currentCompanyId
        ? `/api/companies/${currentCompanyId}`
        : '/api/companies';

    const method = currentCompanyId ? 'PUT' : 'POST';

    const data = await window.apiRequest(path, {
        method,
        body
    });

    const company = getCompanyFromResponse(data);

    if (company) {
        fillCompanyForm(company);
    }

    return company;
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('employerCompanyForm');

    loadCompany();

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        try {
            window.setMessage('employerCompanyMessage', 'Сохранение компании...');

            await saveCompany(form);

            window.setMessage('employerCompanyMessage', 'Компания сохранена.', 'success');
        } catch (error) {
            window.setMessage('employerCompanyMessage', error.message, 'error');
        }
    });
});