const authForm = document.querySelector('[data-auth-form]');

authForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = authForm.querySelector('button[type="submit"]');
    const alertBox = authForm.querySelector('[data-form-alert]');
    const fieldErrors = authForm.querySelectorAll('[data-error-for]');
    const endpoint = authForm.dataset.endpoint || authForm.action;
    const redirect = authForm.dataset.redirect || '/';

    fieldErrors.forEach((element) => {
        element.textContent = '';
        authForm.elements[element.dataset.errorFor]?.classList.remove('is-invalid');
    });

    if (alertBox) {
        alertBox.textContent = '';
        alertBox.classList.remove('is-visible', 'is-error', 'is-success');
    }

    submitButton?.setAttribute('disabled', 'disabled');
    authForm.classList.add('is-loading');

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            body: new FormData(authForm),
        });

        if (response.ok) {
            window.location.assign(redirect);
            return;
        }

        const result = await response.json().catch(() => ({}));
        const errors = result.errors || {};

        Object.entries(errors).forEach(([field, messages]) => {
            const errorElement = authForm.querySelector(`[data-error-for="${field}"]`);
            const input = authForm.elements[field];
            if (errorElement) errorElement.textContent = messages[0] || '';
            input?.classList.add('is-invalid');
        });

        if (alertBox) {
            alertBox.textContent = result.message || 'Please check your details and try again.';
            alertBox.classList.add('is-visible', 'is-error');
        }
    } catch (error) {
        if (alertBox) {
            alertBox.textContent = 'Unable to connect. Please try again.';
            alertBox.classList.add('is-visible', 'is-error');
        }
    } finally {
        submitButton?.removeAttribute('disabled');
        authForm.classList.remove('is-loading');
    }
});

document.querySelectorAll('[data-toggle-password]').forEach((button) => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.togglePassword);
        if (!input) return;

        input.type = input.type === 'password' ? 'text' : 'password';
        button.setAttribute('aria-label', input.type === 'password' ? 'Show password' : 'Hide password');
    });
});
