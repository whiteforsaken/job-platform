document.addEventListener('DOMContentLoaded', async () => {
    const dashboardRoles = {
        '/candidate': 'candidate',
        '/employer': 'employer',
        '/admin': 'admin'
    };

    const requiredRole = dashboardRoles[window.location.pathname];

    if (!requiredRole) {
        return;
    }

    await window.requireAuth(requiredRole);
});
