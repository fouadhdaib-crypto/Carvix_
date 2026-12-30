(() => {
    const page = document.querySelector('[data-customer-car-form]');
    if (!page) return;

    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const loading = page.querySelector('[data-car-form-loading]');
    const errorBox = page.querySelector('[data-car-form-error]');
    const errorText = page.querySelector('[data-car-form-error-text]');
    const loginLink = page.querySelector('[data-car-form-login]');
    const content = page.querySelector('[data-car-form-content]');
    const form = page.querySelector('[data-car-form]');
    const brandSelect = page.querySelector('[data-car-brand]');
    const modelSelect = page.querySelector('[data-car-model]');
    const yearSelect = page.querySelector('[data-car-year]');
    const variantSelect = page.querySelector('[data-car-variant]');
    const mileageInput = page.querySelector('[data-car-mileage]');
    const activeInput = page.querySelector('[data-car-active]');
    const activeChoice = page.querySelector('[data-car-active-choice]');
    const activeNote = page.querySelector('[data-car-active-note]');
    const saveButton = page.querySelector('[data-car-save]');
    const message = page.querySelector('[data-car-form-message]');
    const feedback = page.querySelector('[data-car-form-feedback]');
    let brands = [];
    let selectedCar = null;
    let saving = false;

    const request = async (url, options = {}) => {
        const response = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': csrf,
                ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            },
            ...options,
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

    const optionsFor = (select, placeholder, options) => {
        select.replaceChildren(new Option(placeholder, ''));
        options.forEach(({ value, label }) => select.add(new Option(label, String(value))));
    };

    const currentBrand = () => brands.find((brand) => String(brand.id) === brandSelect.value);
    const currentModel = () => currentBrand()?.car_models.find((model) => String(model.id) === modelSelect.value);
    const yearVariants = () => {
        const model = currentModel();
        const year = Number(yearSelect.value);
        return (model?.car_variants || []).filter((variant) => year >= Number(variant.year_from) && (variant.year_to === null || year <= Number(variant.year_to)));
    };

    const resetBelowBrand = () => {
        optionsFor(modelSelect, 'Choose model', []);
        optionsFor(yearSelect, 'Choose year', []);
        optionsFor(variantSelect, 'Choose engine / trim', []);
        modelSelect.disabled = true;
        yearSelect.disabled = true;
        variantSelect.disabled = true;
        updateSaveButton();
    };

    const fillModels = (selected = '') => {
        const models = currentBrand()?.car_models || [];
        optionsFor(modelSelect, 'Choose model', models.map((model) => ({ value: model.id, label: model.name })));
        modelSelect.disabled = !models.length;
        modelSelect.value = String(selected || '');
        fillYears();
    };

    const fillYears = (selected = '') => {
        const variants = currentModel()?.car_variants || [];
        const years = new Set();
        variants.forEach((variant) => {
            const start = Number(variant.year_from);
            const end = Math.min(Number(variant.year_to || new Date().getFullYear() + 1), new Date().getFullYear() + 1);
            for (let year = start; year <= end; year += 1) years.add(year);
        });
        const sorted = [...years].sort((a, b) => b - a);
        optionsFor(yearSelect, 'Choose year', sorted.map((year) => ({ value: year, label: year })));
        yearSelect.disabled = sorted.length === 0;
        yearSelect.value = String(selected || '');
        fillVariants();
    };

    const fillVariants = (selected = '') => {
        const variants = yearVariants();
        optionsFor(variantSelect, 'Choose engine / trim', variants.map((variant) => {
            const label = [variant.trim, variant.engine_code].filter(Boolean).join(' · ') || 'Catalog variant';
            return { value: variant.id, label };
        }));
        variantSelect.disabled = variants.length === 0;
        variantSelect.value = String(selected || '');
        updateSaveButton();
    };

    const clearErrors = () => {
        page.querySelectorAll('[data-car-error]').forEach((element) => { element.textContent = ''; });
        [brandSelect, modelSelect, yearSelect, variantSelect, mileageInput].forEach((element) => element.removeAttribute('aria-invalid'));
    };

    const updateSaveButton = () => {
        saveButton.disabled = saving || !brandSelect.value || !modelSelect.value || !yearSelect.value || !variantSelect.value;
    };

    const showError = (error) => {
        loading.hidden = true;
        errorText.textContent = error.status === 401 ? 'Sign in to manage the vehicles in your garage.' : error.message || 'The vehicle information could not be loaded.';
        loginLink.hidden = error.status !== 401;
        errorBox.hidden = false;
    };

    const loadForm = async () => {
        loading.hidden = false;
        loading.textContent = 'Loading vehicle catalog…';
        errorBox.hidden = true;
        content.hidden = true;
        try {
            const [catalogPayload, carsPayload] = await Promise.all([
                request(page.dataset.optionsEndpoint),
                page.dataset.carEditId ? request(page.dataset.carsEndpoint) : Promise.resolve({ data: [] }),
            ]);
            brands = Array.isArray(catalogPayload.data) ? catalogPayload.data : [];
            optionsFor(brandSelect, 'Choose manufacturer', brands.map((brand) => ({ value: brand.id, label: brand.name })));

            if (page.dataset.carEditId) {
                selectedCar = (carsPayload.data || []).find((car) => String(car.id) === String(page.dataset.carEditId));
                if (!selectedCar) throw Object.assign(new Error('This vehicle was not found in your garage.'), { status: 404 });
                brandSelect.value = String(selectedCar.brand?.id || '');
                fillModels(selectedCar.model?.id);
                yearSelect.value = String(selectedCar.year);
                fillVariants(selectedCar.variant_id);
                mileageInput.value = selectedCar.mileage ?? '';
                activeInput.checked = Boolean(selectedCar.is_active);
                page.querySelector('[data-car-form-title]').textContent = 'Edit vehicle details';
                const heading = page.querySelector('.shop-page-head h1');
                if (heading) heading.textContent = 'Edit a vehicle';
                saveButton.textContent = 'Save changes';
            } else {
                activeChoice.hidden = true;
                activeNote.hidden = false;
            }

            loading.hidden = true;
            content.hidden = false;
            updateSaveButton();
        } catch (error) {
            showError(error);
        }
    };

    brandSelect.addEventListener('change', () => {
        clearErrors();
        if (!brandSelect.value) resetBelowBrand();
        else fillModels();
    });
    modelSelect.addEventListener('change', () => { clearErrors(); fillYears(); });
    yearSelect.addEventListener('change', () => { clearErrors(); fillVariants(); });
    variantSelect.addEventListener('change', () => { clearErrors(); updateSaveButton(); });
    mileageInput.addEventListener('input', clearErrors);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (saving || saveButton.disabled) return;
        clearErrors();
        message.hidden = true;
        feedback.textContent = '';
        feedback.classList.remove('is-error');
        saving = true;
        saveButton.disabled = true;
        saveButton.textContent = selectedCar ? 'Saving…' : 'Saving…';

        const editId = page.dataset.carEditId;
        const data = {
            variant_id: Number(variantSelect.value),
            year: Number(yearSelect.value),
            mileage: mileageInput.value === '' ? null : Number(mileageInput.value),
        };
        if (editId) data.is_active = activeInput.checked;
        const url = editId ? `${page.dataset.carsEndpoint}/${encodeURIComponent(editId)}` : page.dataset.carsEndpoint;

        try {
            const result = await request(url, { method: editId ? 'PUT' : 'POST', body: JSON.stringify(data) });
            feedback.textContent = result.message || (editId ? 'Vehicle updated.' : 'Vehicle saved.');
            feedback.classList.remove('is-error');
            window.setTimeout(() => { window.location.assign('/shop/garage'); }, 450);
        } catch (error) {
            if (error.status === 422) {
                Object.entries(error.errors || {}).forEach(([field, errors]) => {
                    const messageText = Array.isArray(errors) ? errors[0] : String(errors);
                    const control = field === 'variant_id' ? variantSelect : page.querySelector(`[data-car-${field.replace('_id', '')}]`);
                    control?.setAttribute('aria-invalid', 'true');
                    const errorNode = page.querySelector(`[data-car-error="${field}"]`);
                    if (errorNode) errorNode.textContent = messageText;
                    else {
                        message.textContent = messageText;
                        message.hidden = false;
                    }
                });
            }
            feedback.textContent = error.status === 401 ? 'Sign in to save this vehicle.' : error.message || 'The vehicle could not be saved.';
            feedback.classList.add('is-error');
        } finally {
            saving = false;
            saveButton.textContent = selectedCar ? 'Save changes' : 'Save vehicle';
            updateSaveButton();
        }
    });

    page.querySelector('[data-car-form-retry]').addEventListener('click', loadForm);
    loadForm();
})();
