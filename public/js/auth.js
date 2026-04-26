async function getCurrentUser() {
    try {
        const data = await window.apiRequest('/api/auth/me');

        if (data && data.user) {
            return data.user;
        }

        return data;
    } catch (error) {
        return null;
    }
}

function getHomePathByRole(role) {
    if (role === 'candidate') {
        return '/candidate';
    }

    if (role === 'employer') {
        return '/employer';
    }

    if (role === 'admin') {
        return '/admin';
    }

    return '/';
}

async function logout() {
    try {
        await window.apiRequest('/api/auth/logout', {
            method: 'POST'
        });
    } catch (error) {
        console.error(error);
    }

    window.location.href = '/login';
}

async function requireAuth(requiredRole) {
    const user = await getCurrentUser();

    if (!user) {
        window.location.href = '/login';
        return null;
    }

    if (requiredRole && user.role !== requiredRole) {
        window.location.href = getHomePathByRole(user.role);
        return null;
    }

    return user;
}

function renderUserInfo(user, elementId) {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    if (!user) {
        element.textContent = 'Вы не вошли в систему';
        return;
    }

    element.textContent = `${user.fullName} (${user.role})`;
}

function createNavLink(href, text) {
    const link = document.createElement('a');

    link.href = href;
    link.textContent = text;

    return link;
}

function createLogoutButton() {
    const button = document.createElement('button');

    button.className = 'button button_secondary';
    button.type = 'button';
    button.textContent = 'Выйти';
    button.addEventListener('click', logout);

    return button;
}

async function renderAuthNavigation() {
    const navElements = document.querySelectorAll('[data-auth-nav]');

    if (navElements.length === 0) {
        return;
    }

    const user = await getCurrentUser();

    navElements.forEach((nav) => {
        nav.innerHTML = '';

        nav.appendChild(createNavLink('/vacancies', 'Вакансии'));

        if (user) {
            nav.appendChild(createNavLink(getHomePathByRole(user.role), 'Кабинет'));
            nav.appendChild(createLogoutButton());
            return;
        }

        nav.appendChild(createNavLink('/login', 'Вход'));
        nav.appendChild(createNavLink('/register', 'Регистрация'));
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderAuthNavigation();
});

window.getCurrentUser = getCurrentUser;
window.getHomePathByRole = getHomePathByRole;
window.logout = logout;
window.requireAuth = requireAuth;
window.renderUserInfo = renderUserInfo;
window.renderAuthNavigation = renderAuthNavigation;