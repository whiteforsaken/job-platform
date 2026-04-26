document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const formData = new FormData(form);

        const email = formData.get('email');
        const password = formData.get('password');

        try {
            window.setMessage('loginMessage', 'Выполняется вход...');

            await window.apiRequest('/api/auth/login', {
                method: 'POST',
                body: {
                    email,
                    password
                }
            });

            const user = await window.getCurrentUser();

            if (!user) {
                window.setMessage('loginMessage', 'Вход выполнен, но не удалось получить данные пользователя.', 'error');
                return;
            }

            window.location.href = window.getHomePathByRole(user.role);
        } catch (error) {
            window.setMessage('loginMessage', error.message, 'error');
        }
    });
});