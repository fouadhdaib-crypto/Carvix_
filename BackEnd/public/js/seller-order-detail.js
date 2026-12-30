(() => {
    const page = document.querySelector('[data-seller-order-detail]');
    if (!page) return;

    const endpoint = page.dataset.orderEndpoint;
    const statusEndpoint = page.dataset.statusEndpoint;
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const loading = page.querySelector('[data-order-detail-loading]');
    const errorBox = page.querySelector('[data-order-detail-error]');
    const errorText = page.querySelector('[data-order-detail-error-text]');
    const content = page.querySelector('[data-order-detail-content]');
    const title = page.querySelector('[data-order-title]');
    const subtitle = page.querySelector('[data-order-subtitle]');
    const statusBadge = page.querySelector('[data-order-status-badge]');
    const itemsBody = page.querySelector('[data-order-items]');
    const itemsSummary = page.querySelector('[data-order-items-summary]');
    const address = page.querySelector('[data-shipping-address]');
    const carrier = page.querySelector('[data-shipping-carrier]');
    const tracking = page.querySelector('[data-tracking-number]');
    const timeline = page.querySelector('[data-order-timeline]');
    const actions = page.querySelector('[data-order-actions]');
    const shipFields = page.querySelector('[data-ship-fields]');
    const carrierInput = page.querySelector('[data-shipping-carrier-input]');
    const trackingInput = page.querySelector('[data-tracking-number-input]');
    const actionMessage = page.querySelector('[data-order-action-message]');
    const actionHelp = page.querySelector('[data-action-help]');
    let order = null;
    let submitting = false;
    let armedToShip = false;

    const make = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    };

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
            const validation = Object.values(payload.errors || {}).flat().join(' ');
            throw new Error(validation || payload.message || 'The order request could not be completed.');
        }
        return payload;
    };

    const statusLabel = (value) => String(value || '').replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    const statusClass = (value) => ({ cancelled: 'cancelled', shipped: 'shipped', delivered: 'delivered', pending: 'pending', preparing: 'pending', unfulfilled: 'pending' }[value] || 'pending');
    const formatDate = (value, includeTime = false) => {
        if (!value) return '';
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return '';
        return new Intl.DateTimeFormat(undefined, includeTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }).format(date);
    };
    const formatMoney = (amount, currencyCode) => {
        const value = Number(amount);
        if (!Number.isFinite(value)) return '—';
        try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode || 'JOD' }).format(value); }
        catch { return `${value.toFixed(2)} ${currencyCode || ''}`.trim(); }
    };

    const setAddress = (value) => {
        address.replaceChildren();
        if (value === null || value === undefined || value === '') {
            address.textContent = 'No shipping address was provided.';
            return;
        }
        if (typeof value === 'string') {
            address.textContent = value;
            return;
        }
        if (typeof value === 'object') {
            const values = Object.entries(value).filter(([, item]) => item !== null && item !== undefined && item !== '');
            if (!values.length) {
                address.textContent = 'No shipping address was provided.';
                return;
            }
            values.forEach(([key, item]) => {
                const line = make('div');
                const label = make('strong', '', `${key.replaceAll('_', ' ')}: `);
                line.append(label, document.createTextNode(typeof item === 'object' ? JSON.stringify(item) : String(item)));
                address.append(line);
            });
        }
    };

    const renderItems = () => {
        const items = Array.isArray(order.items) ? order.items : [];
        itemsBody.replaceChildren();
        let quantityTotal = 0;
        items.forEach((item) => {
            const row = make('tr');
            row.append(
                make('td', '', item.product_name || 'Product'),
                make('td', '', item.sku || '—'),
                make('td', '', formatMoney(item.unit_price, order.currency)),
                make('td', '', item.quantity ?? '—'),
                make('td', '', formatMoney(item.line_total, order.currency)),
            );
            itemsBody.append(row);
            quantityTotal += Number(item.quantity) || 0;
        });
        if (!items.length) {
            const row = make('tr');
            const cell = make('td', 'seller-state', 'No items are listed for this order.');
            cell.colSpan = 5;
            row.append(cell);
            itemsBody.append(row);
        }
        itemsSummary.textContent = `${quantityTotal} ${quantityTotal === 1 ? 'item' : 'items'} · Total ${formatMoney(order.grand_total, order.currency)}`;
    };

    const renderTimeline = () => {
        timeline.replaceChildren();
        const status = order.fulfillment_status;
        const stages = ['unfulfilled', 'pending', 'preparing', 'shipped', 'delivered'];
        const rank = stages.indexOf(status);
        const cancelled = status === 'cancelled';
        const items = cancelled ? [...stages.slice(0, Math.max(1, stages.indexOf('pending') + 1)), 'cancelled'] : stages;
        items.forEach((stage) => {
            const item = make('li', '');
            const isComplete = cancelled ? stage === 'unfulfilled' || stage === 'pending' || stage === 'cancelled' : stages.indexOf(stage) <= rank;
            if (isComplete) item.classList.add('is-complete');
            item.append(make('span', '', statusLabel(stage)));
            const timestamp = stage === 'shipped' ? order.shipped_at : (stage === 'delivered' ? order.delivered_at : null);
            if (timestamp) {
                const time = make('time', '', formatDate(timestamp, true));
                time.dateTime = timestamp;
                item.append(time);
            }
            timeline.append(item);
        });
    };

    const submitStatus = async (nextStatus) => {
        if (submitting) return;
        submitting = true;
        actionMessage.classList.remove('is-error');
        actionMessage.textContent = 'Saving fulfilment update…';
        actions.querySelectorAll('button').forEach((button) => { button.disabled = true; });
        const body = { status: nextStatus };
        if (nextStatus === 'shipped') {
            body.shipping_carrier = carrierInput.value.trim() || null;
            body.tracking_number = trackingInput.value.trim() || null;
        }
        try {
            const result = await api(statusEndpoint, { method: 'PATCH', body: JSON.stringify(body) });
            order = result.data || result;
            submitting = false;
            armedToShip = false;
            carrierInput.value = '';
            trackingInput.value = '';
            actionMessage.textContent = 'Fulfilment status updated.';
            renderOrder();
        } catch (error) {
            actionMessage.classList.add('is-error');
            actionMessage.textContent = error.message || 'The status could not be updated.';
            submitting = false;
            renderActions();
        }
    };

    const addActionButton = (label, className, onClick) => {
        const button = make('button', `seller-button ${className || ''}`.trim(), label);
        button.type = 'button';
        button.addEventListener('click', onClick);
        actions.append(button);
    };

    const renderActions = () => {
        actions.replaceChildren();
        shipFields.hidden = true;
        if (submitting) {
            actionHelp.textContent = 'Saving the fulfilment update…';
            addActionButton('Saving…', '', () => {});
            actions.querySelector('button').disabled = true;
            return;
        }

        const current = order.fulfillment_status;
        if (current === 'pending') {
            actionHelp.textContent = 'Move this order to preparation, or cancel it if it cannot be fulfilled.';
            addActionButton('Start preparing', '', () => submitStatus('preparing'));
            addActionButton('Cancel order', 'secondary', () => {
                if (window.confirm('Cancel this order? This action cannot be undone.')) submitStatus('cancelled');
            });
        } else if (current === 'preparing') {
            actionHelp.textContent = 'Mark this order as shipped when it has left your store.';
            shipFields.hidden = !armedToShip;
            addActionButton(armedToShip ? 'Confirm shipped' : 'Mark as shipped', '', () => {
                if (!armedToShip) {
                    armedToShip = true;
                    shipFields.hidden = false;
                    actionMessage.textContent = '';
                    carrierInput.focus();
                } else submitStatus('shipped');
            });
            addActionButton('Cancel order', 'secondary', () => {
                if (window.confirm('Cancel this order? This action cannot be undone.')) submitStatus('cancelled');
            });
        } else if (current === 'shipped') {
            actionHelp.textContent = 'Mark this order delivered when the customer has received it.';
            addActionButton('Mark as delivered', '', () => submitStatus('delivered'));
        } else if (current === 'unfulfilled') {
            actionHelp.textContent = 'This order is unfulfilled. The API does not currently allow a status transition from this status.';
        } else {
            actionHelp.textContent = current === 'delivered' ? 'This order has been delivered.' : 'This order is cancelled. No further status changes are available.';
        }
    };

    const renderOrder = () => {
        title.textContent = order.order_number || `Order ${order.id}`;
        subtitle.textContent = `Placed ${formatDate(order.placed_at, true) || 'date unavailable'}`;
        statusBadge.textContent = statusLabel(order.fulfillment_status);
        statusBadge.className = `seller-status ${statusClass(order.fulfillment_status)}`;
        statusBadge.hidden = false;
        carrier.textContent = order.shipping_carrier || '—';
        tracking.textContent = order.tracking_number || '—';
        setAddress(order.shipping_address);
        renderItems();
        renderTimeline();
        renderActions();
        content.hidden = false;
        loading.hidden = true;
        errorBox.hidden = true;
    };

    const loadOrder = async () => {
        loading.hidden = false;
        loading.textContent = 'Loading order…';
        errorBox.hidden = true;
        content.hidden = true;
        try {
            const result = await api(endpoint);
            order = result.data || result;
            actionMessage.textContent = '';
            renderOrder();
        } catch (error) {
            loading.hidden = true;
            errorText.textContent = error.message || 'Order details could not be loaded.';
            errorBox.hidden = false;
        }
    };

    page.querySelector('[data-order-detail-retry]').addEventListener('click', loadOrder);
    loadOrder();
})();
