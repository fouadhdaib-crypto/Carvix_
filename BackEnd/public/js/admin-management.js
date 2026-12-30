(() => {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
    const numberFormat = new Intl.NumberFormat();

    const api = async (url, options = {}) => {
        const headers = {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(options.headers ?? {}),
        };

        if (options.method && options.method !== 'GET') headers['X-CSRF-TOKEN'] = csrfToken;
        if (options.body !== undefined) headers['Content-Type'] = 'application/json';

        const response = await fetch(url, {
            credentials: 'same-origin',
            cache: 'no-store',
            ...options,
            headers,
        });
        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
            const validationMessage = payload.errors
                ? Object.values(payload.errors).flat().join(' ')
                : '';
            throw new Error(validationMessage || payload.message || `Request failed (${response.status}).`);
        }

        return payload?.data ?? payload;
    };

    const formatDate = (value) => {
        if (!value) return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    };

    const formatOrderDate = (value) => {
        if (!value) return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? '—'
            : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
    };

    const formatMoney = (value, currency = 'USD') => {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return '—';
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
        } catch {
            return `${amount.toLocaleString()} ${currency}`;
        }
    };

    const element = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    };

    const statusClass = (value) => String(value ?? 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '');

    const setError = (root, error) => {
        const box = root.querySelector('[data-management-error]');
        const text = root.querySelector('[data-management-error-text]');
        if (box && text) {
            text.textContent = error.message || 'Could not load data. Please try again.';
            box.hidden = false;
        }
    };

    const clearError = (root) => {
        const box = root.querySelector('[data-management-error]');
        if (box) box.hidden = true;
    };

    const setFeedback = (root, message) => {
        const box = root.querySelector('[data-management-feedback]');
        if (box) {
            box.textContent = message;
            box.hidden = false;
            window.setTimeout(() => { box.hidden = true; }, 3500);
        }
    };

    const showEmpty = (tbody, columns, message) => {
        const row = element('tr');
        const cell = element('td', 'management-message', message);
        cell.colSpan = columns;
        row.append(cell);
        tbody.replaceChildren(row);
    };

    const wireSearch = (root) => {
        const input = root.querySelector('[data-table-search]');
        const tbody = root.querySelector('tbody');
        input?.addEventListener('input', () => {
            const query = input.value.trim().toLowerCase();
            tbody?.querySelectorAll('tr[data-search]').forEach((row) => {
                row.hidden = !row.dataset.search.includes(query);
            });
        });
    };

    const wireModal = (root, modal) => {
        const dialog = modal.querySelector('[role="dialog"]');
        const close = () => {
            modal.hidden = true;
            document.body.classList.remove('modal-open');
        };

        modal.querySelectorAll('[data-modal-close]').forEach((button) => button.addEventListener('click', close));
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !modal.hidden) close();
        });

        return {
            open() {
                modal.hidden = false;
                document.body.classList.add('modal-open');
                window.setTimeout(() => dialog?.focus(), 0);
            },
            close,
        };
    };

    const renderOrderSummary = (root, summary) => {
        root.querySelectorAll('[data-order-stat]').forEach((node) => {
            const key = node.dataset.orderStat;
            node.textContent = key === 'revenue'
                ? formatMoney(summary?.[key] ?? 0, 'USD')
                : numberFormat.format(Number(summary?.[key] ?? 0));
        });
    };

    const startOrdersPage = (root) => {
        const tbody = root.querySelector('[data-orders-table-body]');
        const modal = root.querySelector('[data-order-modal]');
        const modalControl = wireModal(root, modal);
        const detailBox = root.querySelector('[data-order-details]');
        const modalTitle = root.querySelector('#order-modal-title');
        const statusInput = root.querySelector('[data-order-status]');
        const modalError = root.querySelector('[data-modal-error]');
        let currentOrderId = null;
        let orders = [];
        const pageSize = 10;
        let currentPage = 1;
        const pageInfo = root.querySelector('[data-page-info]');
        const previousPage = root.querySelector('[data-page-prev]');
        const nextPage = root.querySelector('[data-page-next]');

        const setOrderStatus = (status) => {
            const value = String(status ?? '');
            if (value && !Array.from(statusInput.options).some((option) => option.value === value)) {
                const option = new Option(value.charAt(0).toUpperCase() + value.slice(1), value);
                statusInput.add(option);
            }
            statusInput.value = value;
        };

        const drawOrders = (items) => {
            orders = Array.isArray(items) ? items : [];
            const query = root.querySelector('[data-table-search]')?.value.trim().toLowerCase() ?? '';
            const filteredOrders = orders.filter((order) => {
                const name = order.user?.name ?? `Customer ${order.user_id ?? ''}`;
                return `${order.order_number ?? ''} ${name} ${order.user?.email ?? ''} ${order.status ?? ''}`.toLowerCase().includes(query);
            });
            const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
            currentPage = Math.min(currentPage, totalPages);

            if (filteredOrders.length === 0) {
                showEmpty(tbody, 6, orders.length ? 'No orders match your search.' : 'No orders found.');
                pageInfo.textContent = 'Showing 0–0 of 0';
                previousPage.disabled = true;
                nextPage.disabled = true;
                return;
            }

            const firstIndex = (currentPage - 1) * pageSize;
            const pageOrders = filteredOrders.slice(firstIndex, firstIndex + pageSize);
            const rows = pageOrders.map((order) => {
                const row = element('tr');
                const orderCell = element('td');
                const customerCell = element('td');
                const dateCell = element('td', '', formatOrderDate(order.placed_at ?? order.created_at));
                const totalCell = element('td', 'management-strong', formatMoney(order.grand_total, order.currency ?? 'USD'));
                const statusCell = element('td');
                const actions = element('td');
                const actionWrap = element('div', 'management-actions');
                const orderNumber = element('span', 'management-strong', order.order_number ?? `Order ${order.id}`);
                const userName = order.user?.name ?? `Customer ${order.user_id ?? '—'}`;
                const customerName = element('span', 'management-strong', userName);
                const customerEmail = order.user?.email ? element('small', 'management-secondary', order.user.email) : null;
                const badge = element('span', `management-status status-${statusClass(order.status)}`, String(order.status ?? 'unknown').replace(/[_-]+/g, ' '));
                const viewButton = element('button', 'management-action', 'Details');
                viewButton.type = 'button';
                viewButton.dataset.orderView = order.id;
                const deleteButton = element('button', 'management-action is-danger', 'Delete');
                deleteButton.type = 'button';
                deleteButton.dataset.orderDelete = order.id;

                orderCell.append(orderNumber);
                if (order.id) orderCell.append(element('small', 'management-secondary', `ID ${order.id}`));
                customerCell.append(customerName);
                if (customerEmail) customerCell.append(customerEmail);
                statusCell.append(badge);
                actionWrap.append(viewButton, deleteButton);
                actions.append(actionWrap);
                row.append(orderCell, customerCell, dateCell, totalCell, statusCell, actions);
                row.dataset.search = `${order.order_number ?? ''} ${userName} ${order.user?.email ?? ''} ${order.status ?? ''}`.toLowerCase();
                return row;
            });

            tbody.replaceChildren(...rows);
            pageInfo.textContent = `Showing ${firstIndex + 1}–${Math.min(firstIndex + pageOrders.length, filteredOrders.length)} of ${filteredOrders.length}`;
            previousPage.disabled = currentPage === 1;
            nextPage.disabled = currentPage === totalPages;
        };

        const load = async () => {
            clearError(root);
            tbody.replaceChildren(element('tr'));
            const loadingCell = element('td', 'management-message', 'Loading orders…');
            loadingCell.colSpan = 6;
            tbody.firstElementChild.append(loadingCell);
            try {
                const [list, summary] = await Promise.all([
                    api(root.dataset.listEndpoint),
                    api(root.dataset.summaryEndpoint),
                ]);
                drawOrders(list);
                renderOrderSummary(root, summary);
            } catch (error) {
                showEmpty(tbody, 6, 'Orders could not be loaded.');
                setError(root, error);
            }
        };

        const detailItem = (label, value) => {
            const item = element('div', 'detail-item');
            item.append(element('span', '', label), element('strong', '', value || '—'));
            return item;
        };

        const loadOrderDetails = async (orderId) => {
            currentOrderId = orderId;
            modalError.hidden = true;
            modalTitle.textContent = 'Order details';
            setOrderStatus('');
            detailBox.replaceChildren(element('p', 'management-message', 'Loading order details…'));
            modalControl.open();

            try {
                const order = await api(`${root.dataset.orderEndpoint}/${encodeURIComponent(orderId)}`);
                const sellerOrders = order.seller_orders ?? order.sellerOrders ?? [];
                modalTitle.textContent = order.order_number ?? `Order ${order.id}`;
                setOrderStatus(order.status);

                const grid = element('div', 'order-detail-grid');
                grid.append(
                    detailItem('Customer', order.user?.name ?? `Customer ${order.user_id ?? '—'}`),
                    detailItem('Email', order.user?.email),
                    detailItem('Placed', formatOrderDate(order.placed_at ?? order.created_at)),
                    detailItem('Order total', formatMoney(order.grand_total, order.currency ?? 'USD')),
                    detailItem('Subtotal', formatMoney(order.subtotal, order.currency ?? 'USD')),
                    detailItem('Shipping', formatMoney(order.shipping_total, order.currency ?? 'USD')),
                    detailItem('Status', order.status),
                    detailItem('Shipping address', typeof order.shipping_address === 'object' ? Object.values(order.shipping_address ?? {}).filter(Boolean).join(', ') : order.shipping_address),
                );

                const sections = [];
                sellerOrders.forEach((sellerOrder) => {
                    const section = element('section', 'order-detail-section seller-order-card');
                    section.append(element('strong', '', `Seller order #${sellerOrder.id} · ${sellerOrder.fulfillment_status ?? '—'}`));
                    const items = sellerOrder.order_items ?? sellerOrder.orderItems ?? [];
                    if (items.length) {
                        const table = element('table', 'detail-table');
                        const thead = element('thead');
                        const header = element('tr');
                        ['Part', 'SKU', 'Qty', 'Line total'].forEach((label) => header.append(element('th', '', label)));
                        thead.append(header);
                        const body = element('tbody');
                        items.forEach((item) => {
                            const row = element('tr');
                            row.append(
                                element('td', '', item.product_name ?? 'Part'),
                                element('td', '', item.sku ?? '—'),
                                element('td', '', item.quantity ?? 0),
                                element('td', '', formatMoney(item.line_total, sellerOrder.currency ?? order.currency ?? 'USD')),
                            );
                            body.append(row);
                        });
                        table.append(thead, body);
                        section.append(table);
                    } else {
                        section.append(element('p', 'management-message', 'No items in this seller order.'));
                    }
                    sections.push(section);
                });

                const fragment = document.createDocumentFragment();
                fragment.append(grid);
                if (sections.length) {
                    fragment.append(element('h3', '', 'Parts in this order'));
                    sections.forEach((section) => fragment.append(section));
                } else {
                    fragment.append(element('p', 'management-message', 'No seller order items were returned.'));
                }
                detailBox.replaceChildren(fragment);
            } catch (error) {
                detailBox.replaceChildren(element('p', 'management-message', 'Could not load this order.'));
                modalError.textContent = error.message;
                modalError.hidden = false;
            }
        };

        tbody.addEventListener('click', async (event) => {
            const viewButton = event.target.closest('[data-order-view]');
            if (viewButton) {
                loadOrderDetails(viewButton.dataset.orderView);
                return;
            }

            const deleteButton = event.target.closest('[data-order-delete]');
            if (!deleteButton || !window.confirm('Soft delete this order? It will be hidden from the active order list.')) return;

            deleteButton.disabled = true;
            try {
                await api(`${root.dataset.orderEndpoint}/${encodeURIComponent(deleteButton.dataset.orderDelete)}`, { method: 'DELETE' });
                setFeedback(root, 'Order deleted.');
                await load();
            } catch (error) {
                setError(root, error);
                deleteButton.disabled = false;
            }
        });

        root.querySelector('[data-save-order-status]')?.addEventListener('click', async (event) => {
            if (!currentOrderId) return;
            const button = event.currentTarget;
            button.disabled = true;
            modalError.hidden = true;
            if (!statusInput.value) {
                modalError.textContent = 'Choose an order status first.';
                modalError.hidden = false;
                button.disabled = false;
                return;
            }
            try {
                await api(`${root.dataset.orderEndpoint}/${encodeURIComponent(currentOrderId)}`, {
                    method: 'PUT',
                    body: JSON.stringify({ status: statusInput.value }),
                });
                modalControl.close();
                setFeedback(root, 'Order status updated.');
                await load();
            } catch (error) {
                modalError.textContent = error.message;
                modalError.hidden = false;
            } finally {
                button.disabled = false;
            }
        });

        root.querySelector('[data-management-refresh]')?.addEventListener('click', load);
        root.querySelector('[data-management-retry]')?.addEventListener('click', load);
        root.querySelector('[data-table-search]')?.addEventListener('input', () => {
            currentPage = 1;
            drawOrders(orders);
        });
        previousPage.addEventListener('click', () => { currentPage -= 1; drawOrders(orders); });
        nextPage.addEventListener('click', () => { currentPage += 1; drawOrders(orders); });
        load();
    };

    const renderUserSummary = (root, summary) => {
        root.querySelectorAll('[data-user-stat]').forEach((node) => {
            node.textContent = numberFormat.format(Number(summary?.[node.dataset.userStat] ?? 0));
        });
    };

    const startUsersPage = (root) => {
        const tbody = root.querySelector('[data-users-table-body]');
        const modal = root.querySelector('[data-user-modal]');
        const modalControl = wireModal(root, modal);
        const detailBox = root.querySelector('[data-user-details]');
        const modalError = root.querySelector('[data-modal-error]');
        let currentUserId = null;
        let users = [];
        const pageSize = 10;
        let currentPage = 1;
        const pageInfo = root.querySelector('[data-page-info]');
        const previousPage = root.querySelector('[data-page-prev]');
        const nextPage = root.querySelector('[data-page-next]');

        const drawUsers = (items) => {
            users = Array.isArray(items) ? items : [];
            const query = root.querySelector('[data-table-search]')?.value.trim().toLowerCase() ?? '';
            const filteredUsers = users.filter((user) => `${user.name ?? ''} ${user.email ?? ''} ${user.role ?? ''}`.toLowerCase().includes(query));
            const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
            currentPage = Math.min(currentPage, totalPages);

            if (filteredUsers.length === 0) {
                showEmpty(tbody, 5, users.length ? 'No users match your search.' : 'No users found.');
                pageInfo.textContent = 'Showing 0–0 of 0';
                previousPage.disabled = true;
                nextPage.disabled = true;
                return;
            }

            const firstIndex = (currentPage - 1) * pageSize;
            const pageUsers = filteredUsers.slice(firstIndex, firstIndex + pageSize);
            const rows = pageUsers.map((user) => {
                const row = element('tr');
                const userCell = element('td');
                const identity = element('div', 'user-table-identity');
                const avatar = element('span', 'user-table-avatar', String(user.name ?? '?').trim().slice(0, 1).toUpperCase());
                const userName = element('span', 'management-strong', user.name ?? 'Unnamed user');
                const emailCell = element('td', '', user.email ?? '—');
                const roleCell = element('td');
                const role = String(user.role ?? 'unknown');
                const roleBadge = element('span', `management-role role-${statusClass(role)}`, role);
                const joinedCell = element('td', '', formatDate(user.created_at));
                const actionsCell = element('td');
                const actions = element('div', 'management-actions');
                const detailsButton = element('button', 'management-action', 'Manage');
                detailsButton.type = 'button';
                detailsButton.dataset.userManage = user.id;
                const deleteButton = element('button', 'management-action is-danger', 'Delete');
                deleteButton.type = 'button';
                deleteButton.dataset.userDelete = user.id;

                identity.append(avatar, userName);
                userCell.append(identity);
                roleCell.append(roleBadge);
                actions.append(detailsButton, deleteButton);
                actionsCell.append(actions);
                row.append(userCell, emailCell, roleCell, joinedCell, actionsCell);
                row.dataset.search = `${user.name ?? ''} ${user.email ?? ''} ${role}`.toLowerCase();
                return row;
            });

            tbody.replaceChildren(...rows);
            pageInfo.textContent = `Showing ${firstIndex + 1}–${Math.min(firstIndex + pageUsers.length, filteredUsers.length)} of ${filteredUsers.length}`;
            previousPage.disabled = currentPage === 1;
            nextPage.disabled = currentPage === totalPages;
        };

        const load = async () => {
            clearError(root);
            const row = element('tr');
            const cell = element('td', 'management-message', 'Loading users…');
            cell.colSpan = 5;
            row.append(cell);
            tbody.replaceChildren(row);
            try {
                const [list, summary] = await Promise.all([
                    api(root.dataset.listEndpoint),
                    api(root.dataset.summaryEndpoint),
                ]);
                drawUsers(list);
                renderUserSummary(root, summary);
            } catch (error) {
                showEmpty(tbody, 5, 'Users could not be loaded.');
                setError(root, error);
            }
        };

        const editField = (labelText, name, value, type = 'text') => {
            const label = element('label');
            label.append(element('span', '', labelText));
            const input = element(type === 'select' ? 'select' : 'input');
            input.name = name;
            if (type !== 'select') input.type = type;
            if (type === 'select') {
                [['customer', 'Customer'], ['seller', 'Seller'], ['admin', 'Admin']].forEach(([roleValue, roleLabel]) => {
                    const option = element('option', '', roleLabel);
                    option.value = roleValue;
                    input.append(option);
                });
                input.value = value ?? 'customer';
            } else {
                input.value = value ?? '';
                input.required = true;
            }
            label.append(input);
            return label;
        };

        const loadUser = async (userId) => {
            currentUserId = userId;
            modalError.hidden = true;
            detailBox.replaceChildren(element('p', 'management-message', 'Loading account details…'));
            modalControl.open();
            try {
                const user = await api(`${root.dataset.userEndpoint}/${encodeURIComponent(userId)}`);
                const head = element('div', 'user-details-head');
                head.append(
                    element('span', 'user-details-avatar', String(user.name ?? '?').trim().slice(0, 1).toUpperCase()),
                    element('div'),
                );
                head.lastElementChild.append(element('strong', '', user.name ?? 'Unnamed user'), element('span', '', user.email ?? ''));

                const fields = element('div', 'user-edit-grid');
                fields.append(
                    editField('Full name', 'name', user.name),
                    editField('Email address', 'email', user.email, 'email'),
                    editField('Account role', 'role', user.role, 'select'),
                );

                const recent = element('section', 'order-detail-section');
                recent.append(element('h3', '', 'Recent orders'));
                const userOrders = user.orders ?? [];
                if (userOrders.length) {
                    const table = element('table', 'detail-table');
                    const headRow = element('tr');
                    ['Order', 'Date', 'Total', 'Status'].forEach((label) => headRow.append(element('th', '', label)));
                    const thead = element('thead');
                    thead.append(headRow);
                    const body = element('tbody');
                    userOrders.forEach((order) => {
                        const row = element('tr');
                        row.append(
                            element('td', '', order.order_number ?? `#${order.id}`),
                            element('td', '', formatDate(order.placed_at)),
                            element('td', '', formatMoney(order.grand_total, order.currency ?? 'USD')),
                            element('td', '', order.status ?? '—'),
                        );
                        body.append(row);
                    });
                    table.append(thead, body);
                    recent.append(table);
                } else {
                    recent.append(element('p', 'management-message', 'This user has no orders yet.'));
                }

                detailBox.replaceChildren(head, fields, recent);
            } catch (error) {
                detailBox.replaceChildren(element('p', 'management-message', 'Could not load this user.'));
                modalError.textContent = error.message;
                modalError.hidden = false;
            }
        };

        tbody.addEventListener('click', async (event) => {
            const manageButton = event.target.closest('[data-user-manage]');
            if (manageButton) {
                loadUser(manageButton.dataset.userManage);
                return;
            }

            const deleteButton = event.target.closest('[data-user-delete]');
            if (!deleteButton || !window.confirm('Soft delete this user account? The account will be hidden from the active users list.')) return;

            deleteButton.disabled = true;
            try {
                await api(`${root.dataset.userEndpoint}/${encodeURIComponent(deleteButton.dataset.userDelete)}`, { method: 'DELETE' });
                setFeedback(root, 'User account deleted.');
                await load();
            } catch (error) {
                setError(root, error);
                deleteButton.disabled = false;
            }
        });

        root.querySelector('[data-save-user]')?.addEventListener('click', async (event) => {
            if (!currentUserId) return;
            const button = event.currentTarget;
            const inputs = detailBox.querySelectorAll('[name]');
            const body = Object.fromEntries(Array.from(inputs, (input) => [input.name, input.value.trim()]));
            button.disabled = true;
            modalError.hidden = true;
            try {
                await api(`${root.dataset.userEndpoint}/${encodeURIComponent(currentUserId)}`, {
                    method: 'PUT',
                    body: JSON.stringify(body),
                });
                modalControl.close();
                setFeedback(root, 'User updated.');
                await load();
            } catch (error) {
                modalError.textContent = error.message;
                modalError.hidden = false;
            } finally {
                button.disabled = false;
            }
        });

        root.querySelector('[data-management-refresh]')?.addEventListener('click', load);
        root.querySelector('[data-management-retry]')?.addEventListener('click', load);
        root.querySelector('[data-table-search]')?.addEventListener('input', () => {
            currentPage = 1;
            drawUsers(users);
        });
        previousPage.addEventListener('click', () => { currentPage -= 1; drawUsers(users); });
        nextPage.addEventListener('click', () => { currentPage += 1; drawUsers(users); });
        load();
    };

    document.querySelectorAll('[data-orders-page]').forEach(startOrdersPage);
    document.querySelectorAll('[data-users-page]').forEach(startUsersPage);
})();
