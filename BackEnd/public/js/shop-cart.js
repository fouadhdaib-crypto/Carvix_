(() => {
    const page = document.querySelector('[data-customer-cart]');
    if (!page) return;

    const baseUrl = page.dataset.cartEndpoint;
    const itemsUrl = page.dataset.itemsEndpoint;
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const loading = page.querySelector('[data-cart-loading]');
    const errorBox = page.querySelector('[data-cart-error]');
    const errorTitle = page.querySelector('[data-cart-error-title]');
    const errorText = page.querySelector('[data-cart-error-text]');
    const loginLink = page.querySelector('[data-cart-login]');
    const stockWarning = page.querySelector('[data-cart-stock-warning]');
    const empty = page.querySelector('[data-cart-empty]');
    const content = page.querySelector('[data-cart-content]');
    const rows = page.querySelector('[data-cart-rows]');
    const totals = page.querySelector('[data-cart-totals]');
    const checkout = page.querySelector('[data-cart-checkout]');
    const dialog = document.querySelector('[data-remove-dialog]');
    const removeName = dialog?.querySelector('[data-remove-item-name]');
    let cart = null;
    let pendingItemId = null;
    let busy = false;

    const node = (tag, className = '', text = null) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== null && text !== undefined) element.textContent = String(text);
        return element;
    };

    const request = async (url, method = 'GET', body = null) => {
        const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
        if (method !== 'GET') {
            headers['X-CSRF-TOKEN'] = csrf;
            headers['Content-Type'] = 'application/json';
        }
        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            cache: 'no-store',
            headers,
            ...(body ? { body: JSON.stringify(body) } : {}),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            const validation = Object.values(payload.errors || {}).flat().join(' ');
            const error = new Error(validation || payload.message || `Cart request failed (${response.status}).`);
            error.status = response.status;
            throw error;
        }
        return payload;
    };

    const money = (amount, currency) => {
        const value = Number(amount);
        if (!Number.isFinite(value)) return `— ${currency || ''}`.trim();
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'JOD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
        } catch {
            return `${value.toFixed(2)} ${currency || ''}`.trim();
        }
    };

    const sameOriginImage = (value) => {
        if (!value) return '/images/carvix-engine.jpg';
        try {
            const parsed = new URL(value, window.location.origin);
            if (parsed.pathname.startsWith('/storage/')) return `${parsed.pathname}${parsed.search}`;
            return value;
        } catch {
            return value;
        }
    };

    const announceCart = () => {
        document.dispatchEvent(new CustomEvent('carvix:cart-updated', { detail: { itemCount: cart?.item_count || 0 } }));
    };

    const renderTotals = () => {
        totals.replaceChildren();
        const currencies = Array.isArray(cart?.totals) ? cart.totals : [];
        if (!currencies.length) {
            totals.append(node('p', 'shop-summary-total', 'Subtotal: 0.00'));
            return;
        }
        currencies.forEach((total) => {
            const line = node('div', 'shop-summary-total');
            line.append(node('span', '', 'Subtotal'), node('strong', '', money(total.subtotal, total.currency)));
            totals.append(line);
        });
    };

    const renderItem = (item) => {
        const product = item.product || {};
        const row = node('tr');
        row.dataset.cartRow = String(item.id);

        const productCell = node('td');
        const productWrap = node('div', 'shop-row-product');
        const image = node('img');
        image.alt = '';
        window.CarvixProductImages.set(image, product, product.image_url ? sameOriginImage(product.image_url) : null);
        image.loading = 'lazy';
        const productInfo = node('span');
        productInfo.append(node('strong', '', product.name || 'Car part'));
        const stockText = item.is_available ? `${product.stock_quantity} available` : 'Currently unavailable';
        productInfo.append(node('small', '', `SKU ${product.sku || '—'} · ${stockText}`));
        productWrap.append(image, productInfo);
        productCell.append(productWrap);

        const priceCell = node('td', '', money(product.price, product.currency));
        const quantityCell = node('td');
        const quantity = node('div', 'shop-quantity');
        quantity.setAttribute('data-quantity', '');
        const minus = node('button', '', '−');
        minus.type = 'button';
        minus.setAttribute('aria-label', `Decrease ${product.name || 'item'} quantity`);
        minus.disabled = busy || !item.is_available || Number(item.quantity) <= 1;
        const input = node('input');
        input.type = 'number';
        input.min = '1';
        input.max = String(Math.max(1, Number(product.stock_quantity) || 1));
        input.value = String(item.quantity);
        input.inputMode = 'numeric';
        input.setAttribute('aria-label', `${product.name || 'Item'} quantity`);
        input.disabled = busy || !item.is_available;
        const plus = node('button', '', '+');
        plus.type = 'button';
        plus.setAttribute('aria-label', `Increase ${product.name || 'item'} quantity`);
        plus.disabled = busy || !item.is_available || Number(item.quantity) >= Number(product.stock_quantity);
        quantity.append(minus, input, plus);

        const saveQuantity = async () => {
            const nextQuantity = Number(input.value);
            if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
                input.value = String(item.quantity);
                return;
            }
            if (nextQuantity === Number(item.quantity)) return;
            await changeItem(item.id, 'PATCH', { quantity: nextQuantity });
        };
        input.addEventListener('change', saveQuantity);
        input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                input.blur();
            }
        });
        minus.addEventListener('click', () => {
            input.value = String(Math.max(1, Number(input.value) - 1));
            saveQuantity();
        });
        plus.addEventListener('click', () => {
            input.value = String(Math.min(Number(input.max), Number(input.value) + 1));
            saveQuantity();
        });
        quantityCell.append(quantity);

        const totalCell = node('td');
        totalCell.append(node('strong', '', money(item.line_total, product.currency)));
        const actionCell = node('td');
        const remove = node('button', 'shop-quiet-button', 'Remove');
        remove.type = 'button';
        remove.setAttribute('aria-label', `Remove ${product.name || 'item'} from cart`);
        remove.disabled = busy;
        remove.addEventListener('click', () => {
            pendingItemId = item.id;
            removeName.textContent = product.name || 'This item';
            dialog?.showModal();
        });
        actionCell.append(remove);

        row.append(productCell, priceCell, quantityCell, totalCell, actionCell);
        return row;
    };

    const renderCart = (data) => {
        cart = data;
        const items = Array.isArray(cart?.items) ? cart.items : [];
        announceCart();
        loading.hidden = true;
        errorBox.hidden = true;
        stockWarning.hidden = !items.some((item) => !item.is_available || Number(item.quantity) > Number(item.product?.stock_quantity || 0));

        if (!items.length) {
            content.hidden = true;
            empty.hidden = false;
            return;
        }

        empty.hidden = true;
        content.hidden = false;
        rows.replaceChildren(...items.map(renderItem));
        renderTotals();
        checkout.setAttribute('aria-disabled', String(items.some((item) => !item.is_available || Number(item.quantity) > Number(item.product?.stock_quantity || 0))));
        checkout.classList.toggle('is-disabled', checkout.getAttribute('aria-disabled') === 'true');
    };

    const showError = (error) => {
        loading.hidden = true;
        content.hidden = true;
        empty.hidden = true;
        errorTitle.textContent = error.status === 401 ? 'Sign in to view your cart.' : 'Cart could not be loaded.';
        errorText.textContent = error.message || 'Please try again.';
        loginLink.hidden = error.status !== 401;
        errorBox.hidden = false;
    };

    const loadCart = async () => {
        loading.hidden = false;
        errorBox.hidden = true;
        empty.hidden = true;
        content.hidden = true;
        try {
            const payload = await request(baseUrl);
            renderCart(payload.data || {});
        } catch (error) {
            showError(error);
        }
    };

    const changeItem = async (id, method, body = null) => {
        if (busy) return;
        busy = true;
        let updatedCart = null;
        try {
            const result = await request(`${itemsUrl}/${encodeURIComponent(id)}`, method, body);
            updatedCart = result.data || {};
            if (result.message) notify(result.message);
        } catch (error) {
            showError(error);
            if (error.status !== 401) await loadCart();
        } finally {
            busy = false;
        }
        if (updatedCart !== null) renderCart(updatedCart);
    };

    const notify = (message) => {
        const toast = document.querySelector('[data-shop-toast]');
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;
        window.clearTimeout(notify.timer);
        notify.timer = window.setTimeout(() => { toast.hidden = true; }, 2600);
    };

    page.querySelector('[data-cart-retry]')?.addEventListener('click', loadCart);
    dialog?.querySelector('[data-confirm-remove-yes]')?.addEventListener('click', async () => {
        if (pendingItemId === null) return;
        const id = pendingItemId;
        pendingItemId = null;
        dialog.close();
        await changeItem(id, 'DELETE');
    });
    checkout?.addEventListener('click', (event) => {
        if (checkout.getAttribute('aria-disabled') === 'true') {
            event.preventDefault();
            notify('Remove unavailable items or reduce quantities to the available stock before checkout.');
        }
    });
    loadCart();
})();
