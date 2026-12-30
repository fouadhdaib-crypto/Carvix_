(() => {
    const page = document.querySelector('[data-admin-products]');
    if (!page) return;

    /* API adapter: all product CRUD and review actions use these admin endpoints. */
    const endpoints = {
        products: page.dataset.productsEndpoint,
        options: page.dataset.optionsEndpoint,
        bulkStatus: page.dataset.bulkStatusEndpoint,
        bulkDelete: page.dataset.bulkDeleteEndpoint,
    };
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
    const state = { products: [], sellers: [], categories: [], status: 'all', search: '', category: 'all', sort: 'newest', page: 1, meta: {}, counts: {}, selected: new Set(), returnFocus: null };
    const body = page.querySelector('[data-products-body]');
    const modal = document.querySelector('[data-modal]');
    const dialog = modal.querySelector('[data-modal-dialog]');
    const modalContent = modal.querySelector('[data-modal-content]');
    const modalFooter = modal.querySelector('[data-modal-footer]');
    const categories = page.querySelector('[data-category-filter]');
    let previewUrl = null;
    let requestNumber = 0;

    const normalize = (product) => ({
        ...product,
        stock: Number(product.stock_quantity ?? 0),
        sellerName: product.seller?.store_name || 'Seller',
        image: product.image_url || product.images?.[0]?.url || '/images/carvix-engine.jpg',
        uiStatus: product.status === 'active' ? 'approved' : (product.status === 'rejected' ? 'rejected' : 'pending'),
        date: product.created_at || '',
        rejectionReason: product.rejection_reason || '',
    });
    const formatPrice = (product) => {
        const currency = String(product.currency || 'JOD').toUpperCase();
        try {
            return new Intl.NumberFormat('en', { style: 'currency', currency, minimumFractionDigits: 2 }).format(Number(product.price));
        } catch {
            return `${Number(product.price).toFixed(2)} ${currency}`;
        }
    };

    const api = async (url, method = 'GET', bodyData = null) => {
        const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
        if (method !== 'GET') headers['X-CSRF-TOKEN'] = csrf;
        const options = { method, credentials: 'same-origin', cache: 'no-store', headers };
        if (bodyData instanceof FormData) options.body = bodyData;
        else if (bodyData !== null) {
            headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(bodyData);
        }
        const response = await fetch(url, options);
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            const error = new Error(payload.message || `Request failed (${response.status}).`);
            error.status = response.status;
            error.payload = payload;
            throw error;
        }
        return payload;
    };

    const showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `product-toast is-${type}`;
        toast.textContent = message;
        document.querySelector('[data-toasts]').append(toast);
        window.setTimeout(() => toast.remove(), 3200);
    };

    const showLoadError = (error) => {
        page.querySelector('[data-load-error-message]').textContent = error.message || 'Could not load products. Please retry.';
        page.querySelector('[data-load-error]').hidden = false;
        body.replaceChildren();
    };

    const setLoading = () => {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 9;
        cell.className = 'products-loading-cell';
        cell.textContent = 'Loading products…';
        row.append(cell);
        body.replaceChildren(row);
    };

    const loadOptions = async () => {
        const payload = await api(endpoints.options);
        state.sellers = payload.data?.sellers ?? [];
        state.categories = payload.data?.categories ?? [];
        categories.replaceChildren(new Option('All categories', 'all'));
        state.categories.forEach((category) => categories.add(new Option(category, category)));
    };

    const updateCounts = () => {
        ['all', 'pending', 'approved', 'rejected'].forEach((key) => {
            page.querySelector(`[data-count="${key}"]`).textContent = new Intl.NumberFormat().format(Number(state.counts[key] ?? 0));
        });
    };

    const renderRow = (product) => {
        const row = document.createElement('tr');
        const checkCell = document.createElement('td');
        checkCell.className = 'products-check-cell';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = state.selected.has(product.id);
        checkbox.dataset.selectProduct = String(product.id);
        checkbox.setAttribute('aria-label', `Select ${product.name}`);
        checkCell.append(checkbox);

        const productCell = document.createElement('td');
        const identity = document.createElement('div');
        identity.className = 'product-identity';
        const image = document.createElement('img');
        image.className = 'product-thumb';
        image.src = product.image;
        image.alt = '';
        image.loading = 'lazy';
        image.onerror = () => { image.onerror = null; image.src = '/images/carvix-engine.jpg'; };
        const copy = document.createElement('div');
        copy.className = 'product-copy';
        const name = document.createElement('strong');
        name.textContent = product.name;
        const sku = document.createElement('small');
        sku.textContent = `SKU ${product.sku}`;
        copy.append(name, sku);
        identity.append(image, copy);
        productCell.append(identity);

        const category = document.createElement('td');
        category.className = 'product-category';
        category.textContent = product.category || '—';
        const price = document.createElement('td');
        price.className = 'product-price';
        price.textContent = formatPrice(product);
        const stock = document.createElement('td');
        stock.className = 'product-stock';
        stock.textContent = String(product.stock);
        const seller = document.createElement('td');
        const sellerName = document.createElement('span');
        sellerName.className = 'product-seller';
        sellerName.textContent = product.sellerName;
        seller.append(sellerName);
        const status = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = `product-status is-${product.uiStatus}`;
        badge.textContent = product.uiStatus;
        status.append(badge);
        const date = document.createElement('td');
        date.className = 'product-date';
        date.textContent = product.date ? new Date(product.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
        const actions = document.createElement('td');
        const actionGroup = document.createElement('div');
        actionGroup.className = 'product-actions';
        actionGroup.append(makeButton('View product', 'view', '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>'));
        actionGroup.append(makeButton('Edit product', 'edit', '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z"/></svg>'));
        if (product.uiStatus !== 'approved') actionGroup.append(makeButton('Approve product', 'approve', '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>', 'is-approve'));
        if (product.uiStatus !== 'rejected') actionGroup.append(makeButton('Reject product', 'reject', '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>', 'is-reject'));
        actionGroup.append(makeButton('Delete product', 'delete', '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg>', 'is-delete'));
        actions.append(actionGroup);
        row.append(checkCell, productCell, category, price, stock, seller, status, date, actions);
        return row;
    };

    const render = () => {
        updateCounts();
        const products = state.products;
        body.replaceChildren(...products.map(renderRow));
        page.querySelector('[data-empty]').hidden = products.length > 0 || Number(state.meta.total) > 0;
        page.querySelector('[data-pagination]').hidden = Number(state.meta.total) === 0;
        const currentPage = Number(state.meta.current_page ?? 1);
        const lastPage = Number(state.meta.last_page ?? 1);
        const perPage = Number(state.meta.per_page ?? 8);
        const total = Number(state.meta.total ?? 0);
        const first = total ? ((currentPage - 1) * perPage) + 1 : 0;
        const last = Math.min(currentPage * perPage, total);
        page.querySelector('[data-page-info]').textContent = `Showing ${first}–${last} of ${total}`;
        page.querySelector('[data-page-number]').textContent = `${currentPage} / ${lastPage}`;
        page.querySelector('[data-page-prev]').disabled = currentPage <= 1;
        page.querySelector('[data-page-next]').disabled = currentPage >= lastPage;
        updateSelection();
    };

    const updateSelection = () => {
        const currentIds = state.products.map((product) => product.id);
        const selectedOnPage = currentIds.filter((id) => state.selected.has(id)).length;
        const selectAll = page.querySelector('[data-select-all]');
        selectAll.checked = currentIds.length > 0 && selectedOnPage === currentIds.length;
        selectAll.indeterminate = selectedOnPage > 0 && selectedOnPage < currentIds.length;
        page.querySelector('[data-selected-count]').textContent = String(state.selected.size);
        page.querySelector('[data-bulk-bar]').hidden = state.selected.size === 0;
    };

    const loadProducts = async () => {
        const currentRequest = ++requestNumber;
        page.querySelector('[data-load-error]').hidden = true;
        setLoading();
        const params = new URLSearchParams({ page: String(state.page), per_page: '8', sort: state.sort === 'price-asc' ? 'price_asc' : (state.sort === 'price-desc' ? 'price_desc' : 'newest') });
        if (state.status !== 'all') params.set('status', state.status);
        if (state.search.trim()) params.set('search', state.search.trim());
        if (state.category !== 'all') params.set('category', state.category);
        try {
            const payload = await api(`${endpoints.products}?${params.toString()}`);
            if (currentRequest !== requestNumber) return;
            state.products = (payload.data ?? []).map(normalize);
            state.counts = payload.counts ?? {};
            state.meta = payload.meta ?? {};
            render();
        } catch (error) {
            if (currentRequest === requestNumber) showLoadError(error);
        }
    };

    const loadAll = async () => {
        try {
            await loadOptions();
            await loadProducts();
        } catch (error) {
            showLoadError(error);
        }
    };

    const makeButton = (label, action, icon, className = '') => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `product-action ${className}`.trim();
        button.dataset.action = action;
        button.setAttribute('aria-label', label);
        button.title = label;
        button.innerHTML = icon;
        return button;
    };

    const openModal = (title, content, footer = '', eyebrow = 'PRODUCT') => {
        state.returnFocus = document.activeElement;
        modal.querySelector('[data-modal-title]').textContent = title;
        modal.querySelector('[data-modal-eyebrow]').textContent = eyebrow;
        modalContent.innerHTML = content;
        modalFooter.innerHTML = footer;
        modal.hidden = false;
        document.body.classList.add('has-open-modal');
        requestAnimationFrame(() => dialog.focus());
    };

    const closeModal = () => {
        if (modal.hidden) return;
        modal.hidden = true;
        document.body.classList.remove('has-open-modal');
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = null;
        if (state.returnFocus instanceof HTMLElement) state.returnFocus.focus();
    };

    const makeField = (label, name, type = 'text', wide = false) => `
        <div class="product-form-field${wide ? ' is-wide' : ''}">
            <label for="product-${name}">${label}</label>
            <input id="product-${name}" name="${name}" type="${type}" data-field="${name}">
            <span class="product-field-error" data-error="${name}" hidden></span>
        </div>`;

    const openProductForm = (product = null) => {
        const isEdit = Boolean(product);
        const content = `<form class="product-form" data-product-form novalidate>
            ${makeField('Product name', 'name', 'text', true)}
            <div class="product-form-field"><label for="product-category">Category</label><select id="product-category" name="category" data-field="category"><option value="">Choose a category</option></select><span class="product-field-error" data-error="category" hidden></span></div>
            ${makeField('Price (JOD)', 'price', 'number')}${makeField('Stock quantity', 'stock_quantity', 'number')}
            <div class="product-form-field"><label for="product-seller_id">Seller</label><select id="product-seller_id" name="seller_id" data-field="seller_id"><option value="">Choose an approved seller</option></select><span class="product-field-error" data-error="seller_id" hidden></span></div>
            ${makeField('SKU / part number', 'sku', 'text')}
            <div class="product-form-field is-wide"><label for="product-description">Description</label><textarea id="product-description" name="description" data-field="description"></textarea><span class="product-field-error" data-error="description" hidden></span></div>
            <div class="product-form-field is-wide"><label for="product-image">Product image</label><input id="product-image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-image-input><div class="product-image-preview"><img src="/images/carvix-engine.jpg" alt="Product image preview" data-image-preview><span data-image-help>Optional · JPG, PNG, WEBP, or AVIF · 4 MB maximum.</span></div><span class="product-field-error" data-error="images" hidden></span></div>
        </form>`;
        openModal(isEdit ? 'Edit product' : 'Add Product', content, `<button type="button" class="products-button products-button-secondary" data-modal-close>Cancel</button><button type="button" class="products-button products-button-primary" data-save-product>${isEdit ? 'Save changes' : 'Add as pending'}</button>`, isEdit ? 'EDIT LISTING' : 'NEW LISTING');
        const form = modalContent.querySelector('[data-product-form]');
        const categorySelect = form.querySelector('[data-field="category"]');
        [...new Set([...state.categories, ...(product?.category ? [product.category] : [])])].forEach((category) => categorySelect.add(new Option(category, category)));
        const sellerSelect = form.querySelector('[data-field="seller_id"]');
        state.sellers.forEach((seller) => sellerSelect.add(new Option(seller.store_name, String(seller.id))));
        if (product?.seller_id && !state.sellers.some((seller) => Number(seller.id) === Number(product.seller_id))) {
            sellerSelect.add(new Option(product.sellerName, String(product.seller_id)));
        }
        if (product) {
            const values = { name: product.name, category: product.category, price: product.price, stock_quantity: product.stock, seller_id: product.seller_id, sku: product.sku, description: product.description || '' };
            Object.entries(values).forEach(([key, value]) => { const field = form.querySelector(`[data-field="${key}"]`); if (field) field.value = value ?? ''; });
            form.querySelector('[data-image-preview]').src = product.image;
        }
        form.querySelector('[data-image-input]').addEventListener('change', (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) {
                setFieldError(form, 'images', 'Choose an image file no larger than 4 MB.');
                event.target.value = '';
                return;
            }
            clearFieldError(form, 'images');
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(file);
            form.querySelector('[data-image-preview]').src = previewUrl;
            form.querySelector('[data-image-help]').textContent = `${file.name} · preview only until saved`;
        });
        modalFooter.querySelector('[data-save-product]').addEventListener('click', () => saveProduct(form, product));
    };

    const setFieldError = (form, name, message) => {
        const error = form.querySelector(`[data-error="${name}"]`);
        const field = form.querySelector(`[data-field="${name}"]`);
        if (error) { error.textContent = message; error.hidden = false; }
        if (field) field.setAttribute('aria-invalid', 'true');
    };

    const clearFieldError = (form, name) => {
        const error = form.querySelector(`[data-error="${name}"]`);
        const field = form.querySelector(`[data-field="${name}"]`);
        if (error) { error.textContent = ''; error.hidden = true; }
        if (field) field.removeAttribute('aria-invalid');
    };

    const saveProduct = async (form, product) => {
        const keys = ['name', 'category', 'price', 'stock_quantity', 'seller_id', 'sku', 'description'];
        let valid = true;
        keys.forEach((key) => {
            const field = form.querySelector(`[data-field="${key}"]`);
            const value = field.value.trim();
            let message = '';
            if (!value && (key !== 'description' || !product)) message = 'This field is required.';
            if (key === 'price' && value && (!Number.isFinite(Number(value)) || Number(value) < 0)) message = 'Enter a valid price of 0 or more.';
            if (key === 'stock_quantity' && value && (!Number.isInteger(Number(value)) || Number(value) < 0)) message = 'Enter a whole number of 0 or more.';
            if (key === 'description' && !product && !value) message = 'This field is required.';
            if (message) { setFieldError(form, key, message); valid = false; }
            else clearFieldError(form, key);
        });
        if (!valid) { form.querySelector('[aria-invalid="true"]')?.focus(); return; }

        const formData = new FormData();
        keys.forEach((key) => {
            const field = form.querySelector(`[data-field="${key}"]`);
            if (product && key === 'seller_id' && Number(field.value) === Number(product.seller_id)) return;
            if (product && key === 'description' && field.value === (product.description || '')) return;
            formData.append(key, field.value);
        });
        const image = form.querySelector('[data-image-input]').files?.[0];
        if (image) formData.append('images[0]', image);
        if (product) formData.append('_method', 'PUT');

        const saveButton = modalFooter.querySelector('[data-save-product]');
        saveButton.disabled = true;
        try {
            const url = product ? `${endpoints.products}/${product.id}` : endpoints.products;
            const payload = await api(url, 'POST', formData);
            closeModal();
            state.page = product ? state.page : 1;
            state.selected.clear();
            await loadProducts();
            showToast(payload.message || (product ? 'Product updated.' : 'Product added and queued for review.'));
        } catch (error) {
            showFormErrors(form, error);
            saveButton.disabled = false;
        }
    };

    const showFormErrors = (form, error) => {
        const errors = error.payload?.errors ?? {};
        const mappings = { stock_quantity: 'stock_quantity', seller_id: 'seller_id', name: 'name', category: 'category', price: 'price', sku: 'sku', description: 'description', 'images.0': 'images' };
        let firstField = null;
        Object.entries(errors).forEach(([key, messages]) => {
            const fieldName = mappings[key] || key;
            setFieldError(form, fieldName, Array.isArray(messages) ? messages[0] : String(messages));
            firstField ||= form.querySelector(`[data-field="${fieldName}"]`);
        });
        if (!Object.keys(errors).length) showToast(error.message, 'error');
        else firstField?.focus();
    };

    const openReject = (ids) => {
        openModal('Reject product listing', '<div class="product-form-field"><label for="reject-reason">Reason for rejection <span aria-hidden="true">*</span></label><textarea id="reject-reason" name="reason" required aria-describedby="reject-error" placeholder="Explain what the seller needs to correct..."></textarea><span class="product-field-error" id="reject-error" data-reject-error hidden></span></div>', '<button type="button" class="products-button products-button-secondary" data-modal-close>Cancel</button><button type="button" class="products-button products-button-danger" data-confirm-reject>Reject product</button>', 'REVIEW ACTION');
        modalFooter.querySelector('[data-confirm-reject]').addEventListener('click', async () => {
            const reasonField = modalContent.querySelector('[name="reason"]');
            const reason = reasonField.value.trim();
            const errorNode = modalContent.querySelector('[data-reject-error]');
            if (!reason) { errorNode.textContent = 'Please enter a reason before rejecting.'; errorNode.hidden = false; reasonField.setAttribute('aria-invalid', 'true'); reasonField.focus(); return; }
            const button = modalFooter.querySelector('[data-confirm-reject]');
            button.disabled = true;
            try {
                await performStatus(ids, 'rejected', reason);
                closeModal();
                showToast(ids.length > 1 ? `${ids.length} products rejected.` : 'Product rejected.');
            } catch (requestError) { showToast(requestError.message, 'error'); button.disabled = false; }
        });
    };

    const performStatus = async (ids, status, reason = null) => {
        if (ids.length > 1) {
            await api(endpoints.bulkStatus, 'PATCH', { product_ids: ids, status, ...(reason ? { rejection_reason: reason } : {}) });
        } else {
            await api(`${endpoints.products}/${ids[0]}/status`, 'PATCH', { status, ...(reason ? { rejection_reason: reason } : {}) });
        }
        state.selected.clear();
        await loadProducts();
    };

    const openDelete = (ids) => {
        openModal(ids.length > 1 ? 'Delete selected products?' : 'Delete this product?', `<p class="product-confirm-copy">${ids.length > 1 ? `You are about to remove <strong>${ids.length} products</strong>.` : 'You are about to remove <strong>this product listing</strong>.'} This cannot be undone.</p>`, '<button type="button" class="products-button products-button-secondary" data-modal-close>Cancel</button><button type="button" class="products-button products-button-danger" data-confirm-delete>Delete</button>', 'CONFIRM DELETE');
        modalFooter.querySelector('[data-confirm-delete]').addEventListener('click', async () => {
            const button = modalFooter.querySelector('[data-confirm-delete]');
            button.disabled = true;
            try {
                const payload = ids.length > 1
                    ? await api(endpoints.bulkDelete, 'DELETE', { product_ids: ids })
                    : await api(`${endpoints.products}/${ids[0]}`, 'DELETE');
                state.selected.clear();
                closeModal();
                await loadProducts();
                showToast(payload.message || 'Product deleted.');
            } catch (error) { showToast(error.message, 'error'); button.disabled = false; }
        });
    };

    const openView = async (product) => {
        openModal('Product details', '<div class="product-detail-view"><img class="product-detail-image" src="/images/carvix-engine.jpg" alt="" data-detail-image><div class="product-detail-copy"><h3 data-detail-name></h3><span class="product-status" data-detail-status></span><dl class="product-detail-list"><div><dt>Category</dt><dd data-detail-category></dd></div><div><dt>Price</dt><dd data-detail-price></dd></div><div><dt>Stock</dt><dd data-detail-stock></dd></div><div><dt>Seller</dt><dd data-detail-seller></dd></div><div><dt>SKU</dt><dd data-detail-sku></dd></div><div><dt>Submitted</dt><dd data-detail-date></dd></div></dl><p data-detail-description></p><div class="product-reason" data-detail-reason hidden></div></div></div>', '<button type="button" class="products-button products-button-secondary" data-modal-close>Close</button><button type="button" class="products-button products-button-primary" data-detail-edit>Edit product</button>');
        try {
            const response = await api(`${endpoints.products}/${product.id}`);
            const item = normalize(response.data);
            const set = (key, value) => { modalContent.querySelector(`[data-detail-${key}]`).textContent = value ?? '—'; };
            const image = modalContent.querySelector('[data-detail-image]');
            image.src = item.image;
            image.alt = item.name;
            image.onerror = () => { image.onerror = null; image.src = '/images/carvix-engine.jpg'; };
            set('name', item.name);
            set('category', item.category);
            set('price', formatPrice(item));
            set('stock', String(item.stock));
            set('seller', item.sellerName);
            set('sku', item.sku);
            set('date', item.date ? new Date(item.date).toLocaleDateString() : '—');
            set('description', item.description || 'No description provided.');
            const badge = modalContent.querySelector('[data-detail-status]');
            badge.className = `product-status is-${item.uiStatus}`;
            badge.textContent = item.uiStatus;
            const reason = modalContent.querySelector('[data-detail-reason]');
            if (item.rejectionReason) { reason.hidden = false; reason.textContent = `Rejection reason: ${item.rejectionReason}`; }
            modalFooter.querySelector('[data-detail-edit]').addEventListener('click', () => openProductForm(item));
        } catch (error) {
            modalContent.textContent = error.message || 'Could not load this product.';
        }
    };

    const actOnProduct = async (product, action) => {
        if (action === 'view') { await openView(product); return; }
        if (action === 'edit') { openProductForm(product); return; }
        if (action === 'reject') { openReject([product.id]); return; }
        if (action === 'delete') { openDelete([product.id]); return; }
        if (action === 'approve') {
            try {
                await performStatus([product.id], 'approved');
                showToast('Product approved and published.');
            } catch (error) { showToast(error.message, 'error'); }
        }
    };

    page.querySelectorAll('[data-status-tab]').forEach((tab) => tab.addEventListener('click', () => {
        state.status = tab.dataset.statusTab;
        state.page = 1;
        state.selected.clear();
        page.querySelectorAll('[data-status-tab]').forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
        loadProducts();
    }));
    let searchTimer;
    page.querySelector('[data-search]').addEventListener('input', (event) => {
        state.search = event.target.value;
        state.page = 1;
        state.selected.clear();
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(loadProducts, 250);
    });
    categories.addEventListener('change', (event) => { state.category = event.target.value; state.page = 1; state.selected.clear(); loadProducts(); });
    page.querySelector('[data-sort]').addEventListener('change', (event) => { state.sort = event.target.value; state.page = 1; loadProducts(); });
    page.querySelector('[data-page-prev]').addEventListener('click', () => { state.page = Math.max(1, Number(state.meta.current_page) - 1); loadProducts(); });
    page.querySelector('[data-page-next]').addEventListener('click', () => { state.page = Math.min(Number(state.meta.last_page), Number(state.meta.current_page) + 1); loadProducts(); });
    page.querySelector('[data-add-product]').addEventListener('click', () => openProductForm());
    page.querySelector('[data-load-retry]').addEventListener('click', loadAll);
    body.addEventListener('click', (event) => {
        const button = event.target.closest('[data-action]');
        if (!button) return;
        const productId = Number(button.closest('tr').querySelector('[data-select-product]').dataset.selectProduct);
        const product = state.products.find((item) => Number(item.id) === productId);
        if (product) actOnProduct(product, button.dataset.action);
    });
    body.addEventListener('change', (event) => {
        if (!event.target.matches('[data-select-product]')) return;
        const id = Number(event.target.dataset.selectProduct);
        if (event.target.checked) state.selected.add(id);
        else state.selected.delete(id);
        updateSelection();
    });
    page.querySelector('[data-select-all]').addEventListener('change', (event) => {
        state.products.forEach((product) => event.target.checked ? state.selected.add(Number(product.id)) : state.selected.delete(Number(product.id)));
        render();
    });
    page.querySelector('[data-bulk-approve]').addEventListener('click', async () => {
        const ids = [...state.selected];
        if (!ids.length) return;
        try { await performStatus(ids, 'approved'); showToast(`${ids.length} products approved and published.`); }
        catch (error) { showToast(error.message, 'error'); }
    });
    page.querySelector('[data-bulk-reject]').addEventListener('click', () => { if (state.selected.size) openReject([...state.selected]); });
    page.querySelector('[data-bulk-delete]').addEventListener('click', () => { if (state.selected.size) openDelete([...state.selected]); });
    modal.addEventListener('click', (event) => { if (event.target.matches('[data-modal-backdrop], [data-modal-close]')) closeModal(); });
    document.addEventListener('keydown', (event) => {
        if (modal.hidden) return;
        if (event.key === 'Escape') closeModal();
        if (event.key === 'Tab') {
            const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')];
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        }
    });

    loadAll();
})();
