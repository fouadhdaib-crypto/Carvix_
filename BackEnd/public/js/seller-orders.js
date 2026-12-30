(() => {
    const page = document.querySelector('[data-seller-orders]');
    if (!page) return;

    const endpoint = page.dataset.ordersEndpoint;
    const orderUrlTemplate = page.dataset.orderUrlTemplate;
    const filters = page.querySelector('[data-order-filters]');
    const search = page.querySelector('[data-order-search]');
    const dateFrom = page.querySelector('[data-date-from]');
    const dateTo = page.querySelector('[data-date-to]');
    const sort = page.querySelector('[data-order-sort]');
    const rows = page.querySelector('[data-order-rows]');
    const state = page.querySelector('[data-orders-state]');
    const table = page.querySelector('[data-orders-table-wrap]');
    const errorBox = page.querySelector('[data-orders-error]');
    const errorText = page.querySelector('[data-orders-error-text]');
    const pagination = page.querySelector('[data-order-pagination]');
    const previous = page.querySelector('[data-page-previous]');
    const next = page.querySelector('[data-page-next]');
    const pageLabel = page.querySelector('[data-page-label]');
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const statuses = new Set(['unfulfilled', 'pending', 'preparing', 'cancelled', 'shipped', 'delivered']);
    let selectedStatus = '';
    let currentPage = 1;
    let lastPage = 1;
    let debounceTimer;

    const make = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    };

    const request = async (url) => {
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': csrfToken,
            },
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            const validation = Object.values(result.errors || {}).flat().join(' ');
            throw new Error(validation || result.message || 'Orders could not be loaded. Please retry.');
        }
        return result;
    };

    const formatStatus = (value) => String(value || '').replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    const statusClass = (value) => ({ pending: 'pending', unfulfilled: 'pending', preparing: 'pending', shipped: 'shipped', delivered: 'delivered', cancelled: 'cancelled' }[value] || 'pending');
    const formatDate = (value) => {
        if (!value) return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
    };
    const formatMoney = (amount, currency) => {
        const numeric = Number(amount);
        if (!Number.isFinite(numeric)) return '—';
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'JOD' }).format(numeric);
        } catch {
            return `${numeric.toFixed(2)} ${currency || ''}`.trim();
        }
    };

    const setLoading = () => {
        state.hidden = false;
        state.textContent = 'Loading orders…';
        table.hidden = true;
        pagination.hidden = true;
        errorBox.hidden = true;
    };

    const renderEmpty = (hasFilters) => {
        rows.replaceChildren();
        const row = make('tr');
        const cell = make('td', '', hasFilters ? 'No orders match these filters.' : 'No orders yet. New orders will appear here.');
        cell.colSpan = 6;
        cell.className = 'seller-state';
        row.append(cell);
        rows.append(row);
    };

    const renderRows = (orders) => {
        rows.replaceChildren();
        orders.forEach((order) => {
            const row = make('tr');
            const orderCell = make('td');
            const link = make('a', 'seller-order-link', order.order_number || `Order ${order.id}`);
            link.href = orderUrlTemplate.replace('__ORDER__', encodeURIComponent(String(order.id)));
            orderCell.append(link);
            const dateCell = make('td', '', formatDate(order.placed_at));
            const items = Array.isArray(order.items) ? order.items : [];
            const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
            const itemsCell = make('td', '', `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`);
            const totalCell = make('td', '', formatMoney(order.grand_total, order.currency));
            const statusCell = make('td');
            const status = statuses.has(order.fulfillment_status) ? order.fulfillment_status : 'pending';
            statusCell.append(make('span', `seller-status ${statusClass(status)}`, formatStatus(status)));
            const actionCell = make('td');
            const openLink = make('a', 'seller-order-link', 'View');
            openLink.href = link.href;
            openLink.setAttribute('aria-label', `View order ${order.order_number || order.id}`);
            actionCell.append(openLink);
            row.append(orderCell, dateCell, itemsCell, totalCell, statusCell, actionCell);
            rows.append(row);
        });
    };

    const buildUrl = () => {
        const url = new URL(endpoint, window.location.origin);
        const term = search.value.trim();
        const [sortBy, direction] = sort.value.split(':');
        if (term) url.searchParams.set('search', term);
        if (selectedStatus) url.searchParams.set('fulfillment_status', selectedStatus);
        if (dateFrom.value) url.searchParams.set('date_from', dateFrom.value);
        if (dateTo.value) url.searchParams.set('date_to', dateTo.value);
        url.searchParams.set('sort', sortBy);
        url.searchParams.set('direction', direction);
        url.searchParams.set('page', String(currentPage));
        url.searchParams.set('per_page', '15');
        return url;
    };

    const loadOrders = async () => {
        setLoading();
        try {
            const result = await request(buildUrl());
            const orders = Array.isArray(result.data) ? result.data : [];
            const meta = result.meta || {};
            currentPage = Number(meta.current_page) || currentPage;
            lastPage = Number(meta.last_page) || 1;
            state.hidden = true;
            table.hidden = false;
            if (orders.length) renderRows(orders);
            else renderEmpty(Boolean(search.value.trim() || selectedStatus || dateFrom.value || dateTo.value));

            pagination.hidden = lastPage <= 1 && currentPage <= 1;
            previous.disabled = currentPage <= 1;
            next.disabled = currentPage >= lastPage;
            pageLabel.textContent = `Page ${currentPage} of ${lastPage} · ${Number(meta.total) || orders.length} orders`;
        } catch (error) {
            state.hidden = true;
            table.hidden = true;
            pagination.hidden = true;
            errorText.textContent = error.message || 'Orders could not be loaded. Please retry.';
            errorBox.hidden = false;
        }
    };

    filters.addEventListener('submit', (event) => {
        event.preventDefault();
        currentPage = 1;
        loadOrders();
    });
    [dateFrom, dateTo, sort].forEach((field) => field.addEventListener('change', () => {
        currentPage = 1;
        loadOrders();
    }));
    search.addEventListener('input', () => {
        window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(() => {
            currentPage = 1;
            loadOrders();
        }, 300);
    });
    page.querySelectorAll('[data-status-filter]').forEach((button) => button.addEventListener('click', () => {
        selectedStatus = button.dataset.statusFilter || '';
        page.querySelectorAll('[data-status-filter]').forEach((chip) => {
            const selected = chip === button;
            chip.classList.toggle('is-selected', selected);
            chip.setAttribute('aria-pressed', String(selected));
        });
        currentPage = 1;
        loadOrders();
    }));
    previous.addEventListener('click', () => {
        if (currentPage > 1) { currentPage -= 1; loadOrders(); }
    });
    next.addEventListener('click', () => {
        if (currentPage < lastPage) { currentPage += 1; loadOrders(); }
    });
    page.querySelector('[data-orders-retry]').addEventListener('click', loadOrders);

    page.querySelectorAll('[data-status-filter]').forEach((button, index) => button.setAttribute('aria-pressed', String(index === 0)));
    loadOrders();
})();
