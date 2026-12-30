(() => {
    const page = document.querySelector('[data-checkout]');
    if (!page) return;
    const steps = ['address', 'delivery', 'review', 'payment'];
    const find = (selector) => page.querySelector(selector);
    const content = find('[data-checkout-content]');
    const loading = find('[data-checkout-loading]');
    const loadError = find('[data-checkout-load-error]');
    const error = find('[data-checkout-error]');
    const next = find('[data-checkout-continue]');
    const back = find('[data-checkout-back]');
    const dialog = find('[data-delete-address-dialog]');
    const csrf = document.querySelector('meta[name="csrf-token"]').content;
    let state = null;
    let busy = false;
    let requestKey = null;
    let deleteId = null;

    const node = (tag, text = '', className = '') => {
        const item = document.createElement(tag);
        item.textContent = text;
        if (className) item.className = className;
        return item;
    };
    const request = async (url, method = 'GET', body = null) => {
        const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
        if (method !== 'GET') headers['X-CSRF-TOKEN'] = csrf;
        if (body) headers['Content-Type'] = 'application/json';
        const response = await fetch(url, {
            method, credentials: 'same-origin', cache: 'no-store', headers,
            ...(body ? { body: JSON.stringify(body) } : {}),
        });
        if (response.redirected || response.status === 401) {
            const failure = new Error('Your session expired. Sign in again to continue.');
            failure.signIn = true;
            throw failure;
        }
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            const messages = Object.values(result.errors || {}).flat().join(' ');
            const failure = new Error(response.status === 419 ? 'Your session expired. Refresh the page and try again.' : messages || result.message || 'Checkout request failed.');
            failure.status = response.status;
            throw failure;
        }
        return result.data;
    };
    const showError = (message) => {
        find('[data-checkout-error-text]').textContent = message;
        error.hidden = false;
    };
    const setBusy = (value) => {
        busy = value;
        page.setAttribute('aria-busy', String(value));
        next.disabled = value || (state?.step === 'address' && !state.addresses.length);
        back.disabled = value;
        next.textContent = value ? 'Please wait…' : state?.step === 'payment' ? 'Place order' : 'Continue';
    };
    const money = (value, currency) => new Intl.NumberFormat('en-US', {
        style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
    }).format(Number(value));
    const addressLine = (address) => [address.address, address.district, address.city].filter(Boolean).join(', ');
    const renderAddresses = () => {
        const list = find('[data-checkout-addresses]');
        list.replaceChildren();
        find('[data-address-empty]').hidden = state.addresses.length > 0;
        state.addresses.forEach((address) => {
            const card = node('div', '', 'checkout-address-card');
            const label = node('label', '', 'checkout-choice');
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.name = 'checkout_address';
            radio.value = address.id;
            radio.checked = Number(state.address_id) === Number(address.id);
            const details = node('span');
            details.append(node('strong', address.name + (address.label ? ' · ' + address.label : '')));
            details.append(node('small', addressLine(address)), node('small', address.phone));
            if (address.is_default) details.append(node('small', 'Default address', 'checkout-default'));
            label.append(radio, details);
            label.addEventListener('change', () => { error.hidden = true; });
            const actions = node('div', '', 'checkout-address-actions');
            const edit = node('a', 'Edit');
            edit.href = page.dataset.addressForm + '?edit=' + encodeURIComponent(address.id) + '&from=checkout';
            const remove = node('button', 'Delete');
            remove.type = 'button';
            remove.addEventListener('click', () => {
                deleteId = address.id;
                dialog.showModal();
            });
            actions.append(edit, remove);
            card.append(label, actions);
            list.append(card);
        });
    };
    const renderSummary = () => {
        const summary = find('[data-checkout-summary]');
        const review = find('[data-checkout-review]');
        summary.replaceChildren();
        review.replaceChildren();
        const quote = state.quote;
        const rows = node('ul', '', 'checkout-items');
        quote.items.forEach((item) => {
            const row = node('li', '', 'checkout-item');
            const image = document.createElement('img');
            image.alt = '';
            image.loading = 'lazy';
            window.CarvixProductImages.set(image, item, item.image_url);
            const detail = node('div');
            detail.append(node('strong', item.name), node('small', 'Qty ' + item.quantity));
            row.append(image, detail, node('strong', money(item.line_total, quote.currency), 'checkout-item-price'));
            rows.append(row);
            review.append(node('p', item.name + ' × ' + item.quantity + ' · ' + money(item.line_total, quote.currency)));
        });
        const totals = node('div', '', 'checkout-totals');
        const line = (label, value, className = '') => {
            const row = node('div', '', className);
            row.append(node('span', label), node('strong', value));
            return row;
        };
        totals.append(line('Subtotal', money(quote.subtotal, quote.currency)));
        totals.append(line('Delivery', Number(quote.delivery) === 0 ? 'Free' : money(quote.delivery, quote.currency)));
        totals.append(line('Total', money(quote.total, quote.currency), 'checkout-grand-total'));
        summary.append(rows, totals);
        const selected = state.addresses.find((address) => Number(address.id) === Number(state.address_id));
        if (selected) review.prepend(node('p', 'Deliver to: ' + selected.name + ' · ' + addressLine(selected)));
        review.append(node('p', 'Standard delivery · Free'));
    };
    const render = () => {
        const current = steps.indexOf(state.step);
        page.querySelectorAll('[data-step-target]').forEach((button) => {
            const index = steps.indexOf(button.dataset.stepTarget);
            button.disabled = index > state.completed;
            button.classList.toggle('is-current', index === current);
            const complete = index < state.completed && index !== current;
            button.classList.toggle('is-complete', complete);
            button.querySelector('.checkout-step-number').textContent = complete ? '✓' : String(index + 1);
            if (index === current) button.setAttribute('aria-current', 'step');
            else button.removeAttribute('aria-current');
        });
        page.querySelectorAll('[data-checkout-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.checkoutPanel !== state.step;
        });
        back.hidden = current === 0;
        error.hidden = true;
        renderAddresses();
        find('[name="checkout_delivery"]').checked = !state.delivery || state.delivery === 'standard';
        renderSummary();
        loading.hidden = true;
        loadError.hidden = true;
        content.hidden = false;
        setBusy(false);
    };
    const updateUrl = (replace = false) => {
        const url = new URL(window.location.href);
        url.searchParams.set('step', state.step);
        if (url.href !== window.location.href) history[replace ? 'replaceState' : 'pushState']({}, '', url);
    };
    const navigate = async (step, replace = false) => {
        if (busy) return;
        setBusy(true);
        try {
            const url = new URL(page.dataset.stateUrl);
            if (steps.includes(step)) url.searchParams.set('step', step);
            state = await request(url);
            render();
            updateUrl(replace);
        } catch (failure) {
            if (content.hidden) {
                loading.hidden = true;
                find('[data-load-error-text]').textContent = failure.message;
                find('[data-checkout-login]').hidden = !failure.signIn;
                loadError.hidden = false;
            } else showError(failure.message);
        } finally {
            setBusy(false);
        }
    };
    next.addEventListener('click', async () => {
        if (busy || !state) return;
        const body = { step: state.step };
        if (state.step === 'address') {
            const selected = find('[name="checkout_address"]:checked');
            if (!selected) {
                showError('Select a delivery address first.');
                find('[name="checkout_address"]')?.focus();
                return;
            }
            body.address_id = Number(selected.value);
        }
        if (state.step === 'delivery') body.delivery = find('[name="checkout_delivery"]:checked')?.value;
        setBusy(true);
        error.hidden = true;
        try {
            if (state.step === 'payment') {
                requestKey ||= crypto.randomUUID();
                const result = await request(page.dataset.payUrl, 'POST', { idempotency_key: requestKey });
                window.location.assign(page.dataset.confirmationUrl + '?payment=' + result.payment_id);
                return;
            }
            state = await request(page.dataset.advanceUrl, 'POST', body);
            render();
            updateUrl();
        } catch (failure) {
            if (body.step === 'payment' && (failure.status === 409 || failure.status === 422)) {
                setBusy(false);
                await navigate('address', true);
            }
            showError(failure.message);
        } finally {
            setBusy(false);
        }
    });
    back.addEventListener('click', () => navigate(steps[steps.indexOf(state.step) - 1]));
    page.querySelectorAll('[data-step-target]').forEach((button) => {
        button.addEventListener('click', () => navigate(button.dataset.stepTarget));
    });
    find('[data-dismiss-error]').addEventListener('click', () => { error.hidden = true; });
    find('[data-checkout-retry]').addEventListener('click', () => navigate(new URL(location.href).searchParams.get('step'), true));
    find('[data-cancel-delete]').addEventListener('click', () => dialog.close());
    find('[data-confirm-delete]').addEventListener('click', async () => {
        dialog.close();
        setBusy(true);
        try {
            await request(page.dataset.addressUrl + '/' + deleteId, 'DELETE');
            setBusy(false);
            await navigate('address', true);
        } catch (failure) {
            showError(failure.message);
        } finally {
            setBusy(false);
            deleteId = null;
        }
    });
    window.addEventListener('popstate', () => navigate(new URL(location.href).searchParams.get('step'), true));
    navigate(new URL(location.href).searchParams.get('step'), true);
})();
