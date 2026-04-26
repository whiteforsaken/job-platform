document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registerForm');

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const formData = new FormData(form);

        const fullName = formData.get('fullName');
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');

        try {
            window.setMessage('registerMessage', 'Выполняется регистрация...');

            await window.apiRequest('/api/auth/register', {
                method: 'POST',
                body: {
                    fullName,
                    email,
                    password,
                    role
                }
            });

            form.reset();

            window.setMessage(
                'registerMessage',
                'Регистрация выполнена. Сейчас можно перейти на страницу входа.',
                'success'
            );

            const messageElement = document.getElementById('registerMessage');

            if (messageElement) {
                const loginLink = document.createElement('a');

                loginLink.href = '/login';
                loginLink.textContent = ' Перейти ко входу';

                messageElement.appendChild(loginLink);
            }
        } catch (error) {
            window.setMessage('registerMessage', error.message, 'error');
        }
    });
});