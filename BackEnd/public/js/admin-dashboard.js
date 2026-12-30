const dashboard = document.querySelector('[data-admin-dashboard]');

if (dashboard) {
    const endpoints = {
        summary: dashboard.dataset.endpoint,
        sales: dashboard.dataset.salesEndpoint,
        orders: dashboard.dataset.ordersEndpoint,
        statuses: dashboard.dataset.statusEndpoint,
    };
    const status = dashboard.querySelector('[data-dashboard-status]');
    const statusText = dashboard.querySelector('[data-dashboard-status-text]');
    const errorPanel = dashboard.querySelector('[data-dashboard-error]');
    const errorText = dashboard.querySelector('[data-dashboard-error-text]');
    const ordersBody = dashboard.querySelector('[data-orders-body]');
    const ordersCount = dashboard.querySelector('[data-orders-count]');
    const refreshButton = dashboard.querySelector('[data-dashboard-refresh]');
    const retryButton = dashboard.querySelector('[data-dashboard-retry]');
    const salesLoading = dashboard.querySelector('[data-sales-loading]');
    const salesEmpty = dashboard.querySelector('[data-sales-empty]');
    const salesCanvas = dashboard.querySelector('[data-sales-chart]');
    const profitState = dashboard.querySelector('[data-profit-state]');
    const statusLoading = dashboard.querySelector('[data-status-loading]');
    const statusDonut = dashboard.querySelector('[data-status-donut]');
    const statusCanvas = dashboard.querySelector('[data-status-chart]');
    const statusTotal = dashboard.querySelector('[data-status-total]');
    const statusLegend = dashboard.querySelector('[data-status-legend]');
    const numberFormatter = new Intl.NumberFormat();
    const compactFormatter = new Intl.NumberFormat(undefined, {
        notation: 'compact',
        maximumFractionDigits: 1,
    });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let salesRows = [];
    let ordersRows = [];
    let activeMetric = 'revenue';
    let salesChart = null;
    let statusChart = null;

    const setStatus = (state, message) => {
        status.className = `dashboard-status is-${state}`;
        statusText.textContent = message;
    };

    const showTableMessage = (message, className = 'table-message') => {
        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.className = className;
        cell.colSpan = 4;
        cell.textContent = message;
        row.append(cell);
        ordersBody.replaceChildren(row);
    };

    const showTableSkeleton = () => {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        const skeleton = document.createElement('span');

        row.className = 'skeleton-row';
        cell.colSpan = 4;
        skeleton.className = 'table-skeleton';
        cell.append(skeleton);
        row.append(cell);
        ordersBody.replaceChildren(row);
    };

    const fetchJson = async (url) => {
        const response = await fetch(url, {
            headers: { Accept: 'application/json' },
            cache: 'no-store',
        });

        if (!response.ok) {
            throw new Error(`Request failed (${response.status}).`);
        }

        return response.json();
    };

    // Accept both the documented { data: ... } response and the legacy array wrapper.
    const unwrapSummary = (payload) => {
        let value = payload;

        for (let depth = 0; depth < 4; depth += 1) {
            if (Array.isArray(value)) {
                value = value[0];
                continue;
            }

            if (value && typeof value === 'object' && value.counts) {
                if (!Array.isArray(value.recent_orders)) {
                    value.recent_orders = [];
                }
                return value;
            }

            if (value && typeof value === 'object' && 'data' in value) {
                value = value.data;
                continue;
            }

            break;
        }

        throw new Error('Dashboard response does not contain counts.');
    };

    const unwrapArray = (payload, keys) => {
        if (Array.isArray(payload)) return payload;

        for (const key of keys) {
            if (Array.isArray(payload?.[key])) return payload[key];
        }

        return null;
    };

    const countUp = (element, target) => {
        const end = Math.max(0, Number(target) || 0);
        const start = Number(element.dataset.currentValue) || 0;
        const duration = reducedMotion ? 0 : 650;

        element.dataset.currentValue = String(end);
        if (duration === 0 || start === end) {
            element.textContent = numberFormatter.format(end);
            return;
        }

        const startedAt = performance.now();
        const tick = (now) => {
            const progress = Math.min((now - startedAt) / duration, 1);
            const eased = 1 - ((1 - progress) ** 3);
            element.textContent = numberFormatter.format(Math.round(start + ((end - start) * eased)));

            if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    };

    const finishStatLoading = () => {
        dashboard.querySelectorAll('.stat-card').forEach((card) => card.classList.remove('is-loading'));
    };

    const formatDate = (value) => {
        if (!value) return '—';
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return '—';

        return date.toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const formatMoney = (value, currency) => {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return '—';

        if (typeof currency === 'string' && /^[A-Z]{3}$/.test(currency)) {
            try {
                return new Intl.NumberFormat(undefined, {
                    style: 'currency',
                    currency,
                    maximumFractionDigits: 2,
                }).format(amount);
            } catch {
                // Fall back to a readable amount if the supplied currency is unsupported.
            }
        }

        return amount.toLocaleString(undefined, { maximumFractionDigits: 2 });
    };

    const renderOrders = (orders) => {
        ordersCount.textContent = `${orders.length} ${orders.length === 1 ? 'order' : 'orders'}`;

        if (orders.length === 0) {
            showTableMessage('No recent orders yet.');
            return;
        }

        const rows = orders.map((order) => {
            const row = document.createElement('tr');
            const customerCell = document.createElement('td');
            const customerIcon = document.createElement('span');
            const customerGlyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            const customerPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            const customerLabel = document.createElement('span');
            const dateCell = document.createElement('td');
            const totalCell = document.createElement('td');
            const statusCell = document.createElement('td');
            const statusBadge = document.createElement('span');
            const orderStatus = typeof order.status === 'string' ? order.status : 'unknown';
            const safeStatus = orderStatus.toLowerCase().replace(/[^a-z0-9-]/g, '');

            customerCell.className = 'customer-cell';
            customerIcon.className = 'customer-icon';
            customerIcon.setAttribute('aria-hidden', 'true');
            customerGlyph.setAttribute('viewBox', '0 0 24 24');
            customerGlyph.setAttribute('fill', 'none');
            customerPath.setAttribute('d', 'M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z');
            customerPath.setAttribute('stroke', 'currentColor');
            customerPath.setAttribute('stroke-width', '1.8');
            customerPath.setAttribute('stroke-linecap', 'round');
            customerPath.setAttribute('stroke-linejoin', 'round');
            customerGlyph.append(customerPath);
            customerIcon.append(customerGlyph);
            customerLabel.className = 'customer-name';
            customerLabel.textContent = order.user_id === null || order.user_id === undefined
                ? 'Guest customer'
                : `Customer ${order.user_id}`;
            customerCell.append(customerIcon, customerLabel);
            dateCell.textContent = formatDate(order.created_at);
            totalCell.className = 'order-total';
            totalCell.textContent = formatMoney(order.grand_total, order.currency);
            statusBadge.className = `order-status status-${safeStatus}`;
            statusBadge.textContent = orderStatus.replace(/[_-]+/g, ' ');
            statusCell.append(statusBadge);
            row.append(customerCell, dateCell, totalCell, statusCell);

            return row;
        });

        ordersBody.replaceChildren(...rows);
    };

    const formatChartDate = (value, options = { month: 'short', day: 'numeric' }) => {
        const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
        return Number.isNaN(date.getTime()) ? String(value ?? '') : date.toLocaleDateString(undefined, options);
    };

    const renderSalesChart = () => {
        const showProfit = activeMetric === 'profit';
        const isOrders = activeMetric === 'orders';
        const chartRows = isOrders ? ordersRows : salesRows;
        profitState.hidden = !showProfit;
        salesCanvas.hidden = showProfit || chartRows.length === 0;
        salesEmpty.textContent = isOrders
            ? 'No order data is available for this month.'
            : 'No sales data is available for this month.';
        salesEmpty.hidden = showProfit || chartRows.length > 0;

        if (salesChart) {
            salesChart.destroy();
            salesChart = null;
        }

        if (showProfit || chartRows.length === 0) return;

        if (!window.Chart) {
            throw new Error('Chart.js could not be loaded. Check your internet connection.');
        }

        const color = isOrders ? '#14a3a5' : '#08a6f5';
        const metricKey = isOrders ? 'orders' : 'revenue';
        const values = chartRows.map((row) => {
            const value = Number(row[metricKey]);
            return Number.isFinite(value) ? value : 0;
        });

        salesChart = new window.Chart(salesCanvas, {
            type: 'line',
            data: {
                labels: chartRows.map((row) => row.date),
                datasets: [{
                    label: isOrders ? 'Orders' : 'Revenue',
                    data: values,
                    borderColor: color,
                    borderWidth: 2.5,
                    pointRadius: values.length > 35 ? 0 : 2,
                    pointHoverRadius: 5,
                    pointBackgroundColor: color,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    tension: 0.38,
                    fill: true,
                    backgroundColor(context) {
                        const { chart } = context;
                        const { ctx, chartArea } = chart;
                        if (!chartArea) return `${color}20`;

                        const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                        gradient.addColorStop(0, `${color}38`);
                        gradient.addColorStop(1, `${color}00`);
                        return gradient;
                    },
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                font: { family: 'Barlow, sans-serif', size: 14 },
                interaction: { intersect: false, mode: 'index' },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#ffffff',
                        borderColor: '#e3e8ef',
                        borderWidth: 1,
                        titleColor: '#0a1733',
                        bodyColor: '#475569',
                        titleFont: { family: 'Barlow, sans-serif', size: 14, weight: '600' },
                        bodyFont: { family: 'Barlow, sans-serif', size: 14 },
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            title(items) {
                                return items.length ? formatChartDate(items[0].label, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
                            },
                            label(context) {
                                const value = Number(context.parsed.y) || 0;
                                const formatted = isOrders
                                    ? numberFormatter.format(value)
                                    : numberFormatter.format(value);
                                return `${context.dataset.label}: ${formatted}`;
                            },
                        },
                    },
                },
                scales: {
                    x: {
                        grid: { display: false },
                        border: { display: false },
                        ticks: {
                            color: '#64748b',
                            maxTicksLimit: 6,
                            maxRotation: 0,
                            autoSkip: true,
                            font: { family: 'Barlow, sans-serif', size: 13 },
                            callback(value, index) {
                                return formatChartDate(chartRows[index]?.date ?? this.getLabelForValue(value));
                            },
                        },
                    },
                    y: {
                        beginAtZero: true,
                        border: { display: false },
                        grid: { color: 'rgba(20, 34, 58, .12)', drawTicks: false },
                        ticks: {
                            color: '#64748b',
                            count: 5,
                            padding: 10,
                            font: { family: 'Barlow, sans-serif', size: 13 },
                            callback(value) {
                                return isOrders ? numberFormatter.format(value) : compactFormatter.format(value);
                            },
                        },
                    },
                },
            },
        });
    };

    const statusStyle = (statusName) => {
        const key = statusName.toLowerCase().replace(/[_\s-]+/g, '');
        const colors = {
            pending: '#e2a008',
            paid: '#16a36a',
            completed: '#16a36a',
            shipped: '#258fe0',
            delivered: '#258fe0',
            processing: '#12a1a0',
            cancelled: '#dc4c3f',
            canceled: '#dc4c3f',
            failed: '#dc4c3f',
            refunded: '#8b70cf',
        };
        return colors[key] || '#8290a5';
    };

    const renderOrderStatuses = (items) => {
        const normalized = items.map((item) => ({
            status: typeof item.status === 'string' ? item.status : 'unknown',
            total: Math.max(0, Number(item.total) || 0),
        }));
        const total = normalized.reduce((sum, item) => sum + item.total, 0);

        statusDonut.hidden = false;
        statusTotal.textContent = numberFormatter.format(total);

        if (statusChart) {
            statusChart.destroy();
            statusChart = null;
        }

        statusLegend.replaceChildren();

        if (normalized.length === 0 || total === 0) {
            const empty = document.createElement('li');
            empty.className = 'status-legend-empty';
            empty.textContent = 'No order data yet.';
            statusLegend.append(empty);
            return;
        }

        if (!window.Chart) {
            throw new Error('Chart.js could not be loaded. Check your internet connection.');
        }

        const colors = normalized.map((item) => statusStyle(item.status));
        statusChart = new window.Chart(statusCanvas, {
            type: 'doughnut',
            data: {
                labels: normalized.map((item) => item.status),
                datasets: [{
                    data: normalized.map((item) => item.total),
                    backgroundColor: colors,
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 5,
                }],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                font: { family: 'Barlow, sans-serif', size: 14 },
                cutout: '68%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#ffffff',
                        borderColor: '#e3e8ef',
                        borderWidth: 1,
                        titleColor: '#0a1733',
                        bodyColor: '#475569',
                        titleFont: { family: 'Barlow, sans-serif', size: 14, weight: '600' },
                        bodyFont: { family: 'Barlow, sans-serif', size: 14 },
                        padding: 11,
                        callbacks: {
                            label(context) {
                                const count = Number(context.raw) || 0;
                                const percentage = total ? ((count / total) * 100).toFixed(1) : '0.0';
                                return ` ${numberFormatter.format(count)} orders (${percentage}%)`;
                            },
                        },
                    },
                },
            },
        });

        const legendRows = normalized.map((item, index) => {
            const row = document.createElement('li');
            const swatch = document.createElement('span');
            const label = document.createElement('span');
            const count = document.createElement('strong');
            const percentage = document.createElement('span');
            const percent = total ? (item.total / total) * 100 : 0;

            row.className = 'status-legend-row';
            swatch.className = 'status-legend-swatch';
            swatch.style.backgroundColor = colors[index];
            swatch.setAttribute('aria-hidden', 'true');
            label.className = 'status-legend-label';
            label.textContent = item.status.replace(/[_-]+/g, ' ');
            count.textContent = numberFormatter.format(item.total);
            percentage.className = 'status-legend-percent';
            percentage.textContent = `${percent.toFixed(1)}%`;
            row.append(swatch, label, percentage, count);

            return row;
        });

        statusLegend.replaceChildren(...legendRows);
    };

    const animateSummary = (data) => {
        dashboard.querySelectorAll('[data-count]').forEach((element) => {
            const raw = data.counts[element.dataset.count];
            const value = Number(raw);

            if (Number.isFinite(value)) {
                countUp(element, value);
            } else {
                element.textContent = '—';
            }
        });
        finishStatLoading();
        renderOrders(data.recent_orders);
    };

    const renderMetric = (metric) => {
        activeMetric = metric;
        dashboard.querySelectorAll('[data-chart-metric]').forEach((button) => {
            const isActive = button.dataset.chartMetric === metric;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        });
        renderSalesChart();
    };

    const loadDashboard = async () => {
        refreshButton.disabled = true;
        errorPanel.hidden = true;
        dashboard.querySelectorAll('.stat-card').forEach((card) => card.classList.add('is-loading'));
        showTableSkeleton();
        salesLoading.hidden = false;
        salesLoading.textContent = 'Loading sales data...';
        salesEmpty.hidden = true;
        salesCanvas.hidden = true;
        profitState.hidden = true;
        statusLoading.hidden = false;
        statusLoading.textContent = 'Loading order statuses...';
        statusDonut.hidden = true;
        statusLegend.replaceChildren();
        statusTotal.textContent = '0';
        setStatus('loading', 'Loading dashboard data...');

        salesChart?.destroy();
        statusChart?.destroy();
        salesChart = null;
        statusChart = null;

        const [summaryResult, salesResult, ordersResult, statusesResult] = await Promise.allSettled([
            fetchJson(endpoints.summary),
            fetchJson(endpoints.sales),
            fetchJson(endpoints.orders),
            fetchJson(endpoints.statuses),
        ]);
        const errors = [];

        if (summaryResult.status === 'fulfilled') {
            try {
                animateSummary(unwrapSummary(summaryResult.value));
            } catch (error) {
                errors.push(error instanceof Error ? error.message : 'Dashboard summary could not be read.');
                finishStatLoading();
                showTableMessage('Dashboard summary is unavailable.');
            }
        } else {
            errors.push('Dashboard summary request failed.');
            finishStatLoading();
            showTableMessage('Dashboard summary is unavailable.');
        }

        if (salesResult.status === 'fulfilled') {
            const rows = unwrapArray(salesResult.value, ['data', 'sales', 'orders']);

            if (rows) {
                salesRows = rows;
                salesLoading.hidden = true;
                try {
                    renderSalesChart();
                } catch (error) {
                    salesLoading.textContent = 'The sales chart could not be displayed.';
                    salesLoading.hidden = false;
                    errors.push(error instanceof Error ? error.message : 'Sales chart could not be rendered.');
                }
            } else {
                salesLoading.textContent = 'Sales data has an unexpected format.';
                errors.push('Sales overview response has an unexpected format.');
            }
        } else {
            salesLoading.textContent = 'Sales data could not be loaded.';
            errors.push('Sales overview request failed.');
        }

        if (ordersResult.status === 'fulfilled') {
            const rows = unwrapArray(ordersResult.value, ['data', 'orders']);

            if (rows) {
                ordersRows = rows;
                if (activeMetric === 'orders') {
                    salesLoading.hidden = true;
                    renderSalesChart();
                }
            } else {
                errors.push('Orders overview response has an unexpected format.');
            }
        } else {
            errors.push('Orders overview request failed.');
        }

        if (statusesResult.status === 'fulfilled') {
            const items = unwrapArray(statusesResult.value, ['data', 'orders', 'statuses']);

            if (items) {
                try {
                    renderOrderStatuses(items);
                    statusLoading.hidden = true;
                } catch (error) {
                    statusDonut.hidden = true;
                    statusLoading.textContent = 'Order status chart could not be rendered.';
                    errors.push(error instanceof Error ? error.message : 'Order status chart could not be rendered.');
                }
            } else {
                statusLoading.textContent = 'Order status data has an unexpected format.';
                errors.push('Order status response has an unexpected format.');
            }
        } else {
            statusLoading.textContent = 'Order statuses could not be loaded.';
            errors.push('Order status request failed.');
        }

        if (errors.length > 0) {
            errorText.textContent = errors.join(' ');
            errorPanel.hidden = false;
            setStatus('error', 'Some dashboard data could not be loaded.');
        } else {
            setStatus('success', 'Dashboard data is up to date.');
        }

        refreshButton.disabled = false;
    };

    dashboard.querySelectorAll('[data-chart-metric]').forEach((button) => {
        button.addEventListener('click', () => renderMetric(button.dataset.chartMetric));
    });
    refreshButton.addEventListener('click', loadDashboard);
    retryButton.addEventListener('click', loadDashboard);
    loadDashboard();
}
