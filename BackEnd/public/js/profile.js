(() => {
    const page = document.querySelector('[data-profile-page]');
    if (!page) return;

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const loading = page.querySelector('[data-profile-loading]');
    const loadError = page.querySelector('[data-profile-load-error]');
    const loadErrorText = page.querySelector('[data-profile-load-error-text]');
    const loginLink = page.querySelector('[data-profile-login]');
    const content = page.querySelector('[data-profile-content]');
    const form = page.querySelector('[data-profile-form]');
    const fields = [...page.querySelectorAll('[data-profile-field]')];
    const saveButton = page.querySelector('[data-profile-save]');
    const feedback = page.querySelector('[data-profile-feedback]');
    const image = page.querySelector('[data-profile-image]');
    const initial = page.querySelector('[data-profile-avatar-initial]');
    const imageInput = page.querySelector('[data-profile-image-input]');
    const imageError = page.querySelector('[data-profile-image-error]');
    const roleDisplays = [...page.querySelectorAll('[data-profile-role]')];
    let originalValues = {};
    let selectedImage = null;
    let previewUrl = null;
    let currentImageUrl = '';
    let saving = false;

    const request = async (url, options = {}) => {
        const headers = {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRF-TOKEN': csrfToken,
            ...(options.body instanceof FormData ? {} : options.body ? { 'Content-Type': 'application/json' } : {}),
            ...(options.headers || {}),
        };
        const response = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store',
            ...options,
            headers,
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            const error = new Error(payload.message || `Request failed (${response.status}).`);
            error.status = response.status;
            error.errors = payload.errors || {};
            throw error;
        }
        return payload;
    };

    const setFieldError = (name, message = '') => {
        const field = fields.find((item) => item.name === name);
        const errorNode = page.querySelector(`[data-profile-field-error="${name}"]`);
        if (field) {
            if (message) field.setAttribute('aria-invalid', 'true');
            else field.removeAttribute('aria-invalid');
        }
        if (errorNode) errorNode.textContent = message;
    };

    const clearFieldErrors = () => fields.forEach((field) => setFieldError(field.name));
    const values = () => Object.fromEntries(fields.map((field) => [field.name, field.value]));
    const fieldsChanged = () => JSON.stringify(values()) !== JSON.stringify(originalValues);
    const changed = () => fieldsChanged() || selectedImage !== null;
    const updateSaveState = () => { saveButton.disabled = saving || !changed(); };

    const setImage = (url) => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }
        if (url) {
            image.src = url;
            image.hidden = false;
            initial.hidden = true;
        } else {
            image.removeAttribute('src');
            image.hidden = true;
            initial.hidden = false;
        }
    };

    const applyProfile = (profile) => {
        fields.forEach((field) => {
            field.value = profile[field.name] == null ? '' : String(profile[field.name]);
        });
        originalValues = values();
        roleDisplays.forEach((element) => {
            const role = String(profile.role || 'Account').replace(/^./, (letter) => letter.toUpperCase());
            if (element.matches('input')) element.value = role;
            else element.textContent = role;
        });
        initial.textContent = String(profile.name || '?').trim().charAt(0).toUpperCase() || '?';
        currentImageUrl = profile.profile_image_url || '';
        setImage(currentImageUrl);
        clearFieldErrors();
        updateSaveState();
    };

    const loadProfile = async () => {
        loading.hidden = false;
        loadError.hidden = true;
        content.hidden = true;
        loginLink.hidden = true;
        loading.textContent = 'Loading profile…';
        try {
            const result = await request(page.dataset.profileEndpoint);
            applyProfile(result.data || result);
            loading.hidden = true;
            content.hidden = false;
        } catch (error) {
            loading.hidden = true;
            loadErrorText.textContent = error.status === 401
                ? 'Sign in to load your profile, then retry.'
                : error.message || 'Your profile could not be loaded.';
            loginLink.hidden = error.status !== 401;
            loadError.hidden = false;
        }
    };

    form.addEventListener('input', (event) => {
        if (event.target.matches('[data-profile-field]')) {
            setFieldError(event.target.name);
            feedback.textContent = '';
            feedback.classList.remove('is-error');
            updateSaveState();
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (saving || !changed()) return;
        clearFieldErrors();
        imageError.textContent = '';
        feedback.textContent = '';
        feedback.classList.remove('is-error');
        saving = true;
        updateSaveState();
        const body = values();
        if (body.phone === '') body.phone = null;
        const shouldSaveFields = fieldsChanged();
        let imageWasSaved = false;

        try {
            if (selectedImage) {
                const formData = new FormData();
                formData.append('profile_image', selectedImage);
                const imageResult = await request(page.dataset.profileImageEndpoint, { method: 'POST', body: formData });
                const profile = imageResult.data || imageResult;
                currentImageUrl = profile.profile_image_url || '';
                setImage(currentImageUrl);
                selectedImage = null;
                imageInput.value = '';
                imageWasSaved = true;
            }

            if (shouldSaveFields) {
                const result = await request(page.dataset.profileEndpoint, { method: 'PUT', body: JSON.stringify(body) });
                applyProfile(result.data || result);
                feedback.textContent = imageWasSaved
                    ? 'Profile details and image saved successfully.'
                    : result.message || 'Profile saved successfully.';
            } else {
                feedback.textContent = 'Profile image saved successfully.';
            }
        } catch (error) {
            if (error.status === 422) {
                Object.entries(error.errors || {}).forEach(([field, messages]) => {
                    const message = Array.isArray(messages) ? messages[0] : String(messages);
                    if (field === 'profile_image') imageError.textContent = message;
                    else setFieldError(field, message);
                });
            }
            feedback.textContent = imageWasSaved
                ? 'The image was saved, but the profile details could not be saved. Please review the errors and save again.'
                : error.message || 'The profile could not be saved.';
            feedback.classList.add('is-error');
        } finally {
            saving = false;
            updateSaveState();
        }
    });

    imageInput.addEventListener('change', () => {
        const file = imageInput.files?.[0] || null;
        selectedImage = file;
        imageError.textContent = '';
        feedback.textContent = '';
        feedback.classList.remove('is-error');
        updateSaveState();
        if (!file) {
            setImage(currentImageUrl);
            return;
        }
        if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) {
            imageError.textContent = 'Choose a supported image no larger than 4 MB.';
            selectedImage = null;
            imageInput.value = '';
            setImage(currentImageUrl);
            updateSaveState();
            return;
        }
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(file);
        image.src = previewUrl;
        image.hidden = false;
        initial.hidden = true;
    });

    page.querySelector('[data-profile-retry]').addEventListener('click', loadProfile);
    loadProfile();
})();
