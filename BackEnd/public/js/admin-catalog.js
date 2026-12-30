(() => {
    const page = document.querySelector('[data-catalog-page]');
    if (!page) return;

    const csrf = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
    const state = { brands: [], inactiveBrands: [], models: [], activeModal: null, modelPage: 1, brandPage: 1 };
    const modelBody = page.querySelector('[data-model-table]');
    const brandBody = page.querySelector('[data-brand-table]');
    const modelModal = page.querySelector('[data-model-modal]');
    const brandModal = page.querySelector('[data-brand-modal]');
    const modelForm = page.querySelector('[data-model-form]');
    const brandForm = page.querySelector('[data-brand-form]');
    const modelError = page.querySelector('[data-model-form-error]');
    const brandError = page.querySelector('[data-brand-form-error]');
    const pageError = page.querySelector('[data-catalog-error]');
    const pageErrorText = page.querySelector('[data-catalog-error-text]');

    const api = async (url, { method = 'GET', body } = {}) => {
        const headers = {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        };

        if (method !== 'GET') headers['X-CSRF-TOKEN'] = csrf;
        if (body !== undefined) headers['Content-Type'] = 'application/json';

        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            cache: 'no-store',
            headers,
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        });
        const payload = response.status === 204 ? null : await response.json().catch(() => ({}));

        if (!response.ok) {
            const validationMessage = payload?.errors
                ? Object.values(payload.errors).flat().join(' ')
                : '';
            throw new Error(validationMessage || payload?.message || `Request failed (${response.status}).`);
        }

        return payload?.data ?? payload;
    };

    const make = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    };

    const iconButton = (action, label, path, danger = false) => {
        const button = make('button', `catalog-icon-button${danger ? ' is-danger' : ''}`);
        button.type = 'button';
        button.dataset[action] = '';
        button.setAttribute('aria-label', label);
        button.title = label;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('aria-hidden', 'true');
        const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        shape.setAttribute('d', path);
        svg.append(shape);
        button.append(svg);
        return button;
    };

    const showMessage = (tbody, colSpan, text) => {
        const row = make('tr');
        const cell = make('td', 'catalog-message', text);
        cell.colSpan = colSpan;
        row.append(cell);
        tbody.replaceChildren(row);
    };

    const showPageError = (error) => {
        pageErrorText.textContent = error.message || 'Could not load catalog data.';
        pageError.hidden = false;
    };

    const clearPageError = () => { pageError.hidden = true; };

    const flash = (message) => {
        const feedback = page.querySelector('[data-catalog-feedback]');
        feedback.textContent = message;
        feedback.hidden = false;
        window.setTimeout(() => { feedback.hidden = true; }, 3200);
    };

    const setCount = (name, value) => {
        const target = page.querySelector(`[data-catalog-count="${name}"]`);
        if (target) target.textContent = Number(value ?? 0).toLocaleString();
        const tabSelector = name === 'brands'
            ? '[data-tab-brand-count]'
            : name === 'models' ? '[data-tab-model-count]' : null;
        const tabTarget = tabSelector ? page.querySelector(tabSelector) : null;
        if (tabTarget) tabTarget.textContent = Number(value ?? 0).toLocaleString();
    };

    const paginate = (items, pageKey, tableKey) => {
        const pageSize = 10;
        const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
        state[pageKey] = Math.min(state[pageKey], totalPages);
        const firstIndex = (state[pageKey] - 1) * pageSize;
        const info = page.querySelector(`[data-catalog-pagination="${tableKey}"] [data-catalog-page-info]`);
        const previous = page.querySelector(`[data-catalog-pagination="${tableKey}"] [data-catalog-page-prev]`);
        const next = page.querySelector(`[data-catalog-pagination="${tableKey}"] [data-catalog-page-next]`);

        info.textContent = items.length
            ? `Showing ${firstIndex + 1}–${Math.min(firstIndex + pageSize, items.length)} of ${items.length}`
            : 'Showing 0–0 of 0';
        previous.disabled = state[pageKey] === 1 || items.length === 0;
        next.disabled = state[pageKey] === totalPages || items.length === 0;

        return items.slice(firstIndex, firstIndex + pageSize);
    };

    const drawModels = () => {
        const query = page.querySelector('[data-model-search]').value.trim().toLowerCase();
        const filteredModels = state.models.filter((model) => `${model.name ?? ''} ${model.brand?.name ?? ''} ${model.id}`.toLowerCase().includes(query));
        const pageModels = paginate(filteredModels, 'modelPage', 'models');

        if (!pageModels.length) {
            showMessage(modelBody, 4, state.models.length ? 'No models match your search.' : 'No models yet. Add a model to start the catalog.');
            return;
        }

        const rows = pageModels.map((model) => {
            const row = make('tr');
            const modelCell = make('td');
            const brandCell = make('td');
            const variantCell = make('td', '', model.car_variants_count ?? 0);
            const actionsCell = make('td');
            const actions = make('div', 'catalog-actions');
            modelCell.append(make('span', '', model.name));
            modelCell.append(make('small', '', `ID #${model.id}`));
            brandCell.append(make('span', 'catalog-brand-pill', model.brand?.name ?? 'Inactive brand'));
            actions.append(
                iconButton('modelEdit', 'Edit model', 'M16 4 20 8M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z'),
                iconButton('modelDelete', 'Delete model', 'M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3', true),
            );
            actionsCell.append(actions);
            row.append(modelCell, brandCell, variantCell, actionsCell);
            row.dataset.modelId = model.id;
            row.dataset.search = `${model.name ?? ''} ${model.brand?.name ?? ''} ${model.id}`.toLowerCase();
            return row;
        });

        modelBody.replaceChildren(...rows);
    };

    const drawBrands = () => {
        const inactive = page.querySelector('[data-brand-filter]').value === 'inactive';
        const brands = inactive ? state.inactiveBrands : state.brands;
        const query = page.querySelector('[data-brand-search]').value.trim().toLowerCase();
        const filteredBrands = brands.filter((brand) => `${brand.name ?? ''} ${brand.id}`.toLowerCase().includes(query));
        const pageBrands = paginate(filteredBrands, 'brandPage', 'brands');
        if (!pageBrands.length) {
            showMessage(brandBody, 4, brands.length ? 'No brands match your search.' : (inactive ? 'There are no inactive brands.' : 'No active brands found.'));
            return;
        }

        const rows = pageBrands.map((brand) => {
            const row = make('tr');
            const nameCell = make('td');
            const countCell = make('td', '', brand.car_models_count ?? 0);
            const statusCell = make('td');
            const actionsCell = make('td');
            const actions = make('div', 'catalog-actions');
            nameCell.append(make('span', '', brand.name));
            nameCell.append(make('small', '', `ID #${brand.id}`));
            statusCell.append(make('span', `catalog-state${inactive ? ' is-inactive' : ''}`, inactive ? 'Inactive' : 'Active'));
            if (inactive) {
                actions.append(iconButton('brandRestore', `Restore ${brand.name}`, 'M20 11a8 8 0 1 0 2 5M20 4v7h-7'));
            } else {
                actions.append(
                    iconButton('brandEdit', `Edit ${brand.name}`, 'M16 4 20 8M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z'),
                    iconButton('brandDelete', `Deactivate ${brand.name}`, 'M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3', true),
                );
            }
            actionsCell.append(actions);
            row.append(nameCell, countCell, statusCell, actionsCell);
            row.dataset.brandId = brand.id;
            row.dataset.search = `${brand.name ?? ''} ${brand.id}`.toLowerCase();
            return row;
        });

        brandBody.replaceChildren(...rows);
    };

    const refreshCatalog = async () => {
        clearPageError();
        showMessage(modelBody, 4, 'Loading models…');
        showMessage(brandBody, 4, 'Loading brands…');
        try {
            const [brands, models, brandCount, modelCount, inactiveCount] = await Promise.all([
                api(page.dataset.brandsEndpoint),
                api(page.dataset.modelsEndpoint),
                api(page.dataset.brandCountEndpoint),
                api(page.dataset.modelCountEndpoint),
                api(page.dataset.inactiveCountEndpoint),
            ]);
            state.brands = Array.isArray(brands) ? brands : [];
            state.models = Array.isArray(models) ? models : [];
            setCount('brands', brandCount.total_brands);
            setCount('models', modelCount.total_models);
            setCount('inactive', inactiveCount.inactive_brands);
            drawModels();
            drawBrands();
            fillBrandSelect();
        } catch (error) {
            showMessage(modelBody, 4, 'Catalog data could not be loaded.');
            showMessage(brandBody, 4, 'Catalog data could not be loaded.');
            showPageError(error);
        }
    };

    const refreshInactiveBrands = async () => {
        clearPageError();
        showMessage(brandBody, 4, 'Loading inactive brands…');
        try {
            const inactiveBrands = await api(page.dataset.inactiveBrandsEndpoint);
            state.inactiveBrands = Array.isArray(inactiveBrands) ? inactiveBrands : [];
            drawBrands();
        } catch (error) {
            showMessage(brandBody, 4, 'Inactive brands could not be loaded.');
            showPageError(error);
        }
    };

    const fillBrandSelect = (selectedId = '') => {
        const select = modelForm.elements.brand_id;
        const placeholder = make('option', '', 'Choose a brand');
        placeholder.value = '';
        select.replaceChildren(placeholder);
        state.brands.forEach((brand) => {
            const option = make('option', '', brand.name);
            option.value = brand.id;
            select.append(option);
        });
        select.value = selectedId ? String(selectedId) : '';
    };

    const openModal = (modal, focusTarget) => {
        state.activeModal = modal;
        modal.hidden = false;
        document.body.classList.add('catalog-modal-open');
        window.setTimeout(() => focusTarget?.focus(), 0);
    };

    const closeModal = (modal) => {
        modal.hidden = true;
        if (state.activeModal === modal) state.activeModal = null;
        if (!state.activeModal) document.body.classList.remove('catalog-modal-open');
    };

    page.querySelectorAll('[data-close-modal]').forEach((button) => {
        button.addEventListener('click', () => closeModal(button.closest('.catalog-modal')));
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && state.activeModal) closeModal(state.activeModal);
    });

    const showFormError = (target, error) => {
        target.textContent = error.message;
        target.hidden = false;
    };

    const openModelForm = (model = null) => {
        modelError.hidden = true;
        modelForm.reset();
        modelForm.dataset.modelId = model?.id ?? '';
        page.querySelector('#model-dialog-title').textContent = model ? 'Edit model' : 'Add model';
        page.querySelector('[data-model-submit]').textContent = model ? 'Save changes' : 'Create model';
        fillBrandSelect(model?.brand_id);
        modelForm.elements.name.value = model?.name ?? '';
        openModal(modelModal, modelForm.elements.brand_id);
    };

    const openBrandForm = (brand = null) => {
        brandError.hidden = true;
        brandForm.reset();
        brandForm.dataset.brandId = brand?.id ?? '';
        page.querySelector('#brand-dialog-title').textContent = brand ? 'Edit brand' : 'Add brand';
        page.querySelector('[data-brand-submit]').textContent = brand ? 'Save changes' : 'Create brand';
        brandForm.elements.name.value = brand?.name ?? '';
        openModal(brandModal, brandForm.elements.name);
    };

    modelForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        modelError.hidden = true;
        const button = page.querySelector('[data-model-submit]');
        const modelId = modelForm.dataset.modelId;
        const method = modelId ? 'PUT' : 'POST';
        button.disabled = true;
        try {
            await api(modelId ? `${page.dataset.modelsEndpoint}/${modelId}` : page.dataset.modelsEndpoint, {
                method,
                body: {
                    brand_id: Number(modelForm.elements.brand_id.value),
                    name: modelForm.elements.name.value.trim(),
                },
            });
            closeModal(modelModal);
            flash(modelId ? 'Model updated.' : 'Model created.');
            await refreshCatalog();
        } catch (error) {
            showFormError(modelError, error);
        } finally {
            button.disabled = false;
        }
    });

    brandForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        brandError.hidden = true;
        const button = page.querySelector('[data-brand-submit]');
        const brandId = brandForm.dataset.brandId;
        button.disabled = true;
        try {
            await api(brandId ? `${page.dataset.brandsEndpoint}/${brandId}` : page.dataset.brandsEndpoint, {
                method: brandId ? 'PUT' : 'POST',
                body: { name: brandForm.elements.name.value.trim() },
            });
            closeModal(brandModal);
            flash(brandId ? 'Brand updated.' : 'Brand created.');
            await refreshCatalog();
            if (page.querySelector('[data-brand-filter]').value === 'inactive') {
                page.querySelector('[data-brand-filter]').value = 'active';
                drawBrands();
            }
        } catch (error) {
            showFormError(brandError, error);
        } finally {
            button.disabled = false;
        }
    });

    modelBody.addEventListener('click', async (event) => {
        const row = event.target.closest('tr[data-model-id]');
        if (!row) return;
        const model = state.models.find((item) => String(item.id) === row.dataset.modelId);
        if (event.target.closest('[data-model-edit]')) {
            openModelForm(model);
            return;
        }
        if (!event.target.closest('[data-model-delete]')) return;
        if (!window.confirm(`Delete model “${model?.name ?? ''}”? Models used by vehicle variants cannot be deleted.`)) return;
        try {
            await api(`${page.dataset.modelsEndpoint}/${row.dataset.modelId}`, { method: 'DELETE' });
            flash('Model deleted.');
            await refreshCatalog();
        } catch (error) {
            showPageError(error);
        }
    });

    brandBody.addEventListener('click', async (event) => {
        const row = event.target.closest('tr[data-brand-id]');
        if (!row) return;
        const brandId = row.dataset.brandId;
        const inactive = page.querySelector('[data-brand-filter]').value === 'inactive';

        if (event.target.closest('[data-brand-edit]')) {
            openBrandForm(state.brands.find((item) => String(item.id) === brandId));
            return;
        }
        if (event.target.closest('[data-brand-restore]')) {
            try {
                await api(`${page.dataset.brandsEndpoint}/${brandId}/restore`, { method: 'POST' });
                flash('Brand restored and available in the active catalog.');
                await refreshCatalog();
                await refreshInactiveBrands();
            } catch (error) {
                showPageError(error);
            }
            return;
        }
        if (!event.target.closest('[data-brand-delete]')) return;
        const brand = state.brands.find((item) => String(item.id) === brandId);
        if (!window.confirm(`Deactivate “${brand?.name ?? 'this brand'}”? It can be restored later.`)) return;
        try {
            await api(`${page.dataset.brandsEndpoint}/${brandId}`, { method: 'DELETE' });
            flash('Brand deactivated. You can restore it from the inactive brands filter.');
            await refreshCatalog();
            if (inactive) await refreshInactiveBrands();
        } catch (error) {
            showPageError(error);
        }
    });

    page.querySelectorAll('[data-catalog-tab]').forEach((tab) => {
        tab.addEventListener('click', async () => {
            const active = tab.dataset.catalogTab;
            page.querySelectorAll('[data-catalog-tab]').forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
            page.querySelectorAll('[data-catalog-panel]').forEach((panel) => { panel.hidden = panel.dataset.catalogPanel !== active; });
            if (active === 'brands' && page.querySelector('[data-brand-filter]').value === 'inactive' && state.inactiveBrands.length === 0) {
                await refreshInactiveBrands();
            }
        });
    });

    page.querySelector('[data-brand-filter]').addEventListener('change', async (event) => {
        state.brandPage = 1;
        if (event.target.value === 'inactive') await refreshInactiveBrands();
        else drawBrands();
    });
    page.querySelector('[data-model-search]').addEventListener('input', () => { state.modelPage = 1; drawModels(); });
    page.querySelector('[data-brand-search]').addEventListener('input', () => { state.brandPage = 1; drawBrands(); });
    page.querySelector('[data-catalog-pagination="models"] [data-catalog-page-prev]').addEventListener('click', () => { state.modelPage -= 1; drawModels(); });
    page.querySelector('[data-catalog-pagination="models"] [data-catalog-page-next]').addEventListener('click', () => { state.modelPage += 1; drawModels(); });
    page.querySelector('[data-catalog-pagination="brands"] [data-catalog-page-prev]').addEventListener('click', () => { state.brandPage -= 1; drawBrands(); });
    page.querySelector('[data-catalog-pagination="brands"] [data-catalog-page-next]').addEventListener('click', () => { state.brandPage += 1; drawBrands(); });
    page.querySelector('[data-add-model]').addEventListener('click', () => openModelForm());
    page.querySelector('[data-add-brand]').addEventListener('click', () => openBrandForm());
    page.querySelector('[data-catalog-retry]').addEventListener('click', refreshCatalog);

    refreshCatalog();
})();
