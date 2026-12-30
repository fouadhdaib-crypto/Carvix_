(() => {
    const page = document.querySelector('[data-customer-orders]');
    if (!page) return;

    const endpoint = page.dataset.ordersEndpoint;
    const detailUrl = page.dataset.orderDetailUrl;
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const searchInput = page.querySelector('[data-order-search]');
    const statusSelect = page.querySelector('[data-order-status]');
    const statusButtons = [...page.querySelectorAll('[data-order-status-filter]')];
    const loading = page.querySelector('[data-orders-loading]');
    const errorBox = page.querySelector('[data-orders-error]');
    const errorText = page.querySelector('[data-orders-error-text]');
    const loginLink = page.querySelector('[data-orders-login]');
    const retryButton = page.querySelector('[data-orders-retry]');
    const results = page.querySelector('[data-orders-results]');
    const tableWrap = page.querySelector('[data-orders-table-wrap]');
    const rows = page.querySelector('[data-order-rows]');
    const noResults = page.querySelector('[data-orders-no-results]');
    const empty = page.querySelector('[data-orders-empty]');
    const pagination = page.querySelector('[data-orders-pagination]');
    const previous = page.querySelector('[data-orders-previous]');
    const next = page.querySelector('[data-orders-next]');
    const pageLabel = page.querySelector('[data-orders-page]');
    let currentPage = 1;
    let lastPage = 1;
    let timer;

    const statusLabels = {
        pending: 'Pending',
        paid: 'Paid',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
    };
    const statusIcons = { pending: '◷', paid: '✓', shipped: '↗', delivered: '✓', cancelled: '×' };

    const node = (tag, className, text) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined && text !== null) element.textContent = String(text);
        return element;
    };

    const request = async (url) => {
        const response = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': csrfToken,
            },
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            const validation = Object.values(payload.errors || {}).flat().join(' ');
            const error = new Error(validation || payload.message || `Orders could not be loaded (${response.status}).`);
            error.status = response.status;
            throw error;
        }
        return payload;
    };

    const formatDate = (value) => {
        if (!value) return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
    };

    const formatTotal = (amount, currency) => {
        const value = Number(amount);
        if (!Number.isFinite(value)) return '—';
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'JOD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
        } catch {
            return `${value.toFixed(2)} ${currency || ''}`.trim();
        }
    };

    const statusBadge = (status) => {
        const key = String(status || '').toLowerCase();
        const badge = node('span', `order-badge order-badge--${statusLabels[key] ? key : 'pending'}`);
        badge.append(node('span', '', statusIcons[key] || '•'), document.createTextNode(` ${statusLabels[key] || key || 'Unknown'}`));
        return badge;
    };

    const renderOrders = (orders) => {
        rows.replaceChildren();
        orders.forEach((order) => {
            const row = node('tr');
            const numberCell = node('td');
            numberCell.append(node('strong', '', order.order_number || `Order ${order.id}`));
            row.append(numberCell, node('td', '', formatDate(order.placed_at)));

            const count = Number(order.items_count) || 0;
            row.append(node('td', '', `${count} ${count === 1 ? 'item' : 'items'}`));
            row.append(node('td', '', formatTotal(order.grand_total, order.currency)));

            const statusCell = node('td');
            statusCell.append(statusBadge(order.status));
            row.append(statusCell);

            const actionCell = node('td');
            const link = node('a', 'shop-link', 'View order →');
            link.href = detailUrl.replace('__ORDER__', encodeURIComponent(String(order.order_number || order.id)));
            actionCell.append(link);
            row.append(actionCell);
            rows.append(row);
        });
    };

    const syncStatusControls = (status) => {
        statusSelect.value = status;
        statusButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.orderStatusFilter === status)));
    };

    const loadOrders = async (pageNumber = 1) => {
        currentPage = pageNumber;
        loading.hidden = false;
        errorBox.hidden = true;
        empty.hidden = true;
        results.hidden = true;
        loading.textContent = 'Loading orders…';
        const params = new URLSearchParams({ page: String(currentPage), per_page: '10' });
        if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
        if (statusSelect.value) params.set('status', statusSelect.value);

        try {
            const payload = await request(`${endpoint}?${params.toString()}`);
            const orders = Array.isArray(payload.data) ? payload.data : [];
            const meta = payload.meta || {};
            currentPage = Number(meta.current_page) || 1;
            lastPage = Number(meta.last_page) || 1;
            loading.hidden = true;

            if (!orders.length) {
                if (searchInput.value.trim() || statusSelect.value) {
                    results.hidden = false;
                    tableWrap.hidden = true;
                    noResults.hidden = false;
                } else {
                    empty.hidden = false;
                }
                pagination.hidden = true;
                return;
            }

            renderOrders(orders);
            tableWrap.hidden = false;
            noResults.hidden = true;
            results.hidden = false;
            pagination.hidden = lastPage <= 1;
            pageLabel.textContent = `${currentPage} / ${lastPage}`;
            previous.disabled = currentPage <= 1;
            next.disabled = currentPage >= lastPage;
        } catch (error) {
            loading.hidden = true;
            errorText.textContent = error.status === 401
                ? 'Sign in to view your orders.'
                : error.message || 'Orders could not be loaded.';
            loginLink.hidden = error.status !== 401;
            errorBox.hidden = false;
        }
    };

    const scheduleSearch = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => loadOrders(1), 280);
    };

    searchInput.addEventListener('input', scheduleSearch);
    statusSelect.addEventListener('change', () => loadOrders(1));
    statusButtons.forEach((button) => button.addEventListener('click', () => {
        syncStatusControls(button.dataset.orderStatusFilter || '');
        loadOrders(1);
    }));
    previous.addEventListener('click', () => { if (currentPage > 1) loadOrders(currentPage - 1); });
    next.addEventListener('click', () => { if (currentPage < lastPage) loadOrders(currentPage + 1); });
    retryButton.addEventListener('click', () => loadOrders(currentPage));

    loadOrders();
})();
