async function apiRequest(path, options = {}) {
    const requestOptions = {
        method: options.method || 'GET',
        credentials: 'include',
        headers: {
            ...(options.headers || {})
        }
    };

    if (options.body) {
        requestOptions.headers['Content-Type'] = 'application/json';
        requestOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(path, requestOptions);

    let data = null;

    try {
        data = await response.json();
    } catch (error) {
        data = null;
    }

    if (!response.ok) {
        const message = data && data.message
            ? data.message
            : 'Ошибка запроса к серверу';

        throw new Error(message);
    }

    return data;
}

function setMessage(elementId, text, type = '') {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    element.style.display = '';
    element.textContent = text;
    element.className = 'message';

    if (type === 'success') {
        element.classList.add('message_success');
    }

    if (type === 'error') {
        element.classList.add('message_error');
    }
}

window.apiRequest = apiRequest;
window.setMessage = setMessage;