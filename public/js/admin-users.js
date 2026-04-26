function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value ?? '';
    return div.innerHTML;
}
function getRoleText(role) {
    if (role === 'candidate') {
        return 'Соискатель';
    }

    if (role === 'employer') {
        return 'Работодатель';
    }

    if (role === 'admin') {
        return 'Администратор';
    }

    return role || 'Не указана';
}

function getBlockedText(isBlocked) {
    return isBlocked ? 'Заблокирован' : 'Активен';
}

function createUserCard(user) {
    const card = document.createElement('article');
    card.className = 'card';

    const blockButton = user.isBlocked
        ? '<button class="button button_secondary" type="button" disabled>Уже заблокирован</button>'
        : `<button class="button button_secondary" type="button" data-user-id="${encodeURIComponent(user.id)}">Заблокировать</button>`;

    card.innerHTML = `
        <h3 class="card__title">${escapeHtml(user.fullName || 'Без имени')}</h3>

        <div class="tag-list">
            <span class="tag">${escapeHtml(getRoleText(user.role))}</span>
        </div>

        <div class="meta-list">
            <div class="meta-list__item">
                <span class="meta-list__label">Email:</span>
                <span>${escapeHtml(user.email || 'Не указан')}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">Статус:</span>
                <span>${escapeHtml(getBlockedText(user.isBlocked))}</span>
            </div>

            <div class="meta-list__item">
                <span class="meta-list__label">ID:</span>
                <span>${escapeHtml(user.id)}</span>
            </div>
        </div>

        <div class="card__actions">
            ${blockButton}
        </div>
    `;

    return card;
}

function renderUsers(users) {
    const list = document.getElementById('adminUsersList');

    if (!list) {
        return;
    }

    list.innerHTML = '';

    if (!Array.isArray(users) || users.length === 0) {
        const message = document.createElement('div');
        message.className = 'empty-state empty-state_compact';
        message.textContent = 'Пользователи не найдены.';

        list.appendChild(message);
        return;
    }

    users.forEach((user) => {
        list.appendChild(createUserCard(user));
    });
}

async function loadAdminUsers() {
    try {
        const user = await window.requireAuth('admin');

        if (!user) {
            return;
        }

        window.setMessage('adminUsersMessage', 'Загрузка пользователей...');

        const data = await window.apiRequest('/api/admin/users');
        const users = data.users || [];

        renderUsers(users);

        window.setMessage(
            'adminUsersMessage',
            `Всего пользователей: ${users.length}`,
            'success'
        );
    } catch (error) {
        window.setMessage('adminUsersMessage', error.message, 'error');
    }
}

async function blockUser(userId) {
    await window.apiRequest(`/api/admin/users/${userId}/block`, {
        method: 'PATCH'
    });

    await loadAdminUsers();
}

document.addEventListener('DOMContentLoaded', () => {
    const list = document.getElementById('adminUsersList');

    loadAdminUsers();

    if (!list) {
        return;
    }

    list.addEventListener('click', async (event) => {
        const button = event.target.closest('button[data-user-id]');

        if (!button) {
            return;
        }

        try {
            window.setMessage('adminUsersMessage', 'Блокировка пользователя...');

            await blockUser(button.dataset.userId);

            window.setMessage('adminUsersMessage', 'Пользователь заблокирован.', 'success');
        } catch (error) {
            window.setMessage('adminUsersMessage', error.message, 'error');
        }
    });
});
