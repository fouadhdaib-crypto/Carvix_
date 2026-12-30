(() => {
    const page = document.querySelector('[data-seller-store]');
    if (!page) return;

    const endpoint = page.dataset.storeEndpoint;
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const form = page.querySelector('[data-store-form]');
    const fields = [...page.querySelectorAll('[data-store-field]')];
    const loading = page.querySelector('[data-store-loading]');
    const loadError = page.querySelector('[data-store-load-error]');
    const loadErrorText = page.querySelector('[data-store-load-error-text]');
    const content = page.querySelector('[data-store-content]');
    const manufacturers = page.querySelector('[data-store-manufacturers]');
    const saveButton = page.querySelector('[data-store-save]');
    const message = page.querySelector('[data-store-message]');
    let initialValues = {};
    let saving = false;

    const api = async (url, options = {}) => {
        const method = options.method || 'GET';
        const headers = {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(method !== 'GET' ? { 'X-CSRF-TOKEN': csrfToken, 'Content-Type': 'application/json' } : {}),
            ...(options.headers || {}),
        };
        const response = await fetch(url, { credentials: 'same-origin', ...options, headers });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            const error = new Error(payload.message || 'The request could not be completed.');
            error.status = response.status;
            error.errors = payload.errors || {};
            throw error;
        }
        return payload;
    };

    const valuesFromForm = () => Object.fromEntries(fields.map((field) => [field.name, field.value]));
    const hasChanges = () => JSON.stringify(valuesFromForm()) !== JSON.stringify(initialValues);
    const updateSaveButton = () => { saveButton.disabled = saving || !hasChanges(); };
    const setError = (field, text) => {
        const input = form.elements.namedItem(field);
        const errorNode = form.querySelector(`[data-field-error="${field}"]`);
        if (input) {
            if (text) input.setAttribute('aria-invalid', 'true');
            else input.removeAttribute('aria-invalid');
        }
        if (errorNode) errorNode.textContent = text || '';
    };
    const clearErrors = () => fields.forEach((field) => setError(field.name, ''));
    const displayValue = (value) => value === null || value === undefined ? '' : String(value);

    const renderManufacturers = (items) => {
        manufacturers.replaceChildren();
        const safeItems = Array.isArray(items) ? items : [];
        if (!safeItems.length) {
            manufacturers.append(Object.assign(document.createElement('span'), { className: 'seller-muted', textContent: 'No manufacturers assigned yet.' }));
            return;
        }
        safeItems.forEach((manufacturer) => {
            const chip = document.createElement('span');
            chip.className = 'seller-manufacturer-chip';
            chip.textContent = manufacturer.name || 'Manufacturer';
            manufacturers.append(chip);
        });
    };

    const showLoadError = (error) => {
        loading.hidden = true;
        content.hidden = true;
        loadErrorText.textContent = error.message || 'Store settings could not be loaded.';
        loadError.hidden = false;
    };

    const loadStore = async () => {
        loading.hidden = false;
        loading.textContent = 'Loading store settings…';
        content.hidden = true;
        loadError.hidden = true;
        try {
            const result = await api(endpoint);
            const store = result.data || result;
            fields.forEach((field) => { field.value = displayValue(store[field.name]); });
            initialValues = valuesFromForm();
            renderManufacturers(store.manufacturers);
            clearErrors();
            message.textContent = '';
            message.classList.remove('is-error');
            loading.hidden = true;
            content.hidden = false;
            updateSaveButton();
        } catch (error) {
            showLoadError(error);
        }
    };

    fields.forEach((field) => field.addEventListener('input', () => {
        setError(field.name, '');
        message.textContent = '';
        message.classList.remove('is-error');
        updateSaveButton();
    }));

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (saving || !hasChanges()) return;

        clearErrors();
        message.classList.remove('is-error');
        message.textContent = '';
        saving = true;
        updateSaveButton();
        const values = valuesFromForm();
        ['contact_email', 'phone', 'address', 'return_policy'].forEach((key) => { if (values[key] === '') values[key] = null; });

        try {
            const result = await api(endpoint, { method: 'PUT', body: JSON.stringify(values) });
            const store = result.data || result;
            fields.forEach((field) => { field.value = displayValue(store[field.name]); });
            initialValues = valuesFromForm();
            renderManufacturers(store.manufacturers);
            message.textContent = 'Store settings saved.';
        } catch (error) {
            if (error.status === 422) {
                Object.entries(error.errors || {}).forEach(([field, messages]) => {
                    const messageText = Array.isArray(messages) ? messages[0] : String(messages);
                    setError(field, messageText);
                });
                message.textContent = error.message || 'Please check the highlighted fields.';
            } else {
                message.textContent = error.message || 'Store settings could not be saved.';
            }
            message.classList.add('is-error');
        } finally {
            saving = false;
            updateSaveButton();
        }
    });

    page.querySelector('[data-store-retry]').addEventListener('click', loadStore);
    loadStore();
})();
