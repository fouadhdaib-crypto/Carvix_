(() => {
    const page = document.querySelector('[data-sellers-page]');
    if (!page) return;

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
    const tbody = page.querySelector('[data-sellers-table]');
    const errorBox = page.querySelector('[data-sellers-error]');
    const errorText = page.querySelector('[data-sellers-error-text]');
    const feedback = page.querySelector('[data-sellers-feedback]');
    const search = page.querySelector('[data-seller-search]');
    const numberFormat = new Intl.NumberFormat();
    const pageSize = 10;
    let allSellers = [];
    let currentPage = 1;
    const pageInfo = page.querySelector('[data-page-info]');
    const previousPage = page.querySelector('[data-page-prev]');
    const nextPage = page.querySelector('[data-page-next]');

    const api = async (url, method = 'GET') => {
        const headers = {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        };
        if (method !== 'GET') headers['X-CSRF-TOKEN'] = csrfToken;

        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            cache: 'no-store',
            headers,
        });
        const payload = response.status === 204 ? null : await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(payload?.message || `Request failed (${response.status}).`);
        }

        return payload?.data ?? payload;
    };

    const make = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    };

    const showError = (error) => {
        errorText.textContent = error.message || 'Could not load sellers. Please retry.';
        errorBox.hidden = false;
    };

    const showFeedback = (message) => {
        feedback.textContent = message;
        feedback.hidden = false;
        window.setTimeout(() => { feedback.hidden = true; }, 3200);
    };

    const renderCounts = (counts) => {
        page.querySelectorAll('[data-seller-count]').forEach((node) => {
            node.textContent = numberFormat.format(Number(counts?.[node.dataset.sellerCount] ?? 0));
        });
    };

    const renderSellers = (items) => {
        allSellers = Array.isArray(items) ? items : [];
        const query = search.value.trim().toLowerCase();
        const sellers = allSellers.filter((seller) => {
            const user = seller.user ?? {};
            return `${seller.store_name ?? ''} ${user.name ?? ''} ${user.email ?? ''} ${seller.approval_status ?? ''} ${seller.is_active ? 'active' : 'inactive'}`.toLowerCase().includes(query);
        });
        const totalPages = Math.max(1, Math.ceil(sellers.length / pageSize));
        currentPage = Math.min(currentPage, totalPages);

        if (!sellers.length) {
            const row = make('tr');
            const cell = make('td', 'management-message', allSellers.length ? 'No sellers match your search.' : 'No sellers found.');
            cell.colSpan = 7;
            row.append(cell);
            tbody.replaceChildren(row);
            pageInfo.textContent = 'Showing 0–0 of 0';
            previousPage.disabled = true;
            nextPage.disabled = true;
            return;
        }

        const firstIndex = (currentPage - 1) * pageSize;
        const currentSellers = sellers.slice(firstIndex, firstIndex + pageSize);
        const rows = currentSellers.map((seller) => {
            const row = make('tr');
            const storeCell = make('td');
            const ownerCell = make('td');
            const approvalCell = make('td');
            const activeCell = make('td');
            const payoutCell = make('td');
            const createdCell = make('td', '', seller.created_at ? new Date(seller.created_at).toLocaleDateString() : '—');
            const actionsCell = make('td');
            const actions = make('div', 'management-actions');
            const storeName = seller.store_name ?? `Seller ${seller.id}`;
            const approval = String(seller.approval_status ?? 'unknown');
            const isActive = Boolean(seller.is_active);
            const user = seller.user ?? {};

            storeCell.append(make('span', 'seller-store', storeName));
            storeCell.append(make('small', 'seller-store-id', `Seller ID #${seller.id}`));
            ownerCell.append(make('span', 'seller-owner', user.name ?? 'Unknown owner'));
            ownerCell.append(make('small', 'seller-owner-email', user.email ?? 'No email')); 
            approvalCell.append(make('span', `management-status status-${approval.toLowerCase()}`, approval.replace(/[_-]+/g, ' ')));
            activeCell.append(make('span', `seller-account-status${isActive ? '' : ' is-inactive'}`, isActive ? 'Active' : 'Inactive'));
            const payoutReady = Boolean(seller.stripe_charges_enabled && seller.stripe_payouts_enabled);
            const payoutText = payoutReady ? 'Ready' : (seller.stripe_onboarding_status || 'Not set up').replace(/[_-]+/g, ' ');
            payoutCell.append(make('span', `seller-payout${payoutReady ? ' is-ready' : ''}`, payoutText));

            if (approval === 'pending') {
                const approveButton = make('button', 'management-action seller-approve', 'Approve');
                approveButton.type = 'button';
                approveButton.dataset.approveSeller = seller.id;
                actions.append(approveButton);
            }
            if (isActive) {
                const deactivateButton = make('button', 'management-action is-danger', 'Deactivate');
                deactivateButton.type = 'button';
                deactivateButton.dataset.deactivateSeller = seller.id;
                actions.append(deactivateButton);
            } else {
                const activateButton = make('button', 'management-action seller-activate', 'Activate');
                activateButton.type = 'button';
                activateButton.dataset.activateSeller = seller.id;
                actions.append(activateButton);
            }
            if (!actions.childElementCount) actions.append(make('span', 'management-secondary', 'No actions'));

            actionsCell.append(actions);
            row.append(storeCell, ownerCell, approvalCell, activeCell, payoutCell, createdCell, actionsCell);
            row.dataset.search = `${storeName} ${user.name ?? ''} ${user.email ?? ''} ${approval} ${isActive ? 'active' : 'inactive'}`.toLowerCase();
            return row;
        });

        tbody.replaceChildren(...rows);
        pageInfo.textContent = `Showing ${firstIndex + 1}–${Math.min(firstIndex + currentSellers.length, sellers.length)} of ${sellers.length}`;
        previousPage.disabled = currentPage === 1;
        nextPage.disabled = currentPage === totalPages;
    };

    const load = async () => {
        errorBox.hidden = true;
        const loadingRow = make('tr');
        const loadingCell = make('td', 'management-message', 'Loading sellers…');
        loadingCell.colSpan = 7;
        loadingRow.append(loadingCell);
        tbody.replaceChildren(loadingRow);

        try {
            const [sellers, counts] = await Promise.all([
                api(page.dataset.listEndpoint),
                api(page.dataset.countsEndpoint),
            ]);
            renderSellers(Array.isArray(sellers) ? sellers : []);
            renderCounts(counts);
        } catch (error) {
            const errorRow = make('tr');
            const errorCell = make('td', 'management-message', 'Seller data could not be loaded.');
            errorCell.colSpan = 7;
            errorRow.append(errorCell);
            tbody.replaceChildren(errorRow);
            showError(error);
        }
    };

    tbody.addEventListener('click', async (event) => {
        const approveButton = event.target.closest('[data-approve-seller]');
        if (approveButton) {
            approveButton.disabled = true;
            try {
                await api(`${page.dataset.sellersEndpoint}/${approveButton.dataset.approveSeller}/approve`, 'PATCH');
                showFeedback('Seller approved.');
                await load();
            } catch (error) {
                showError(error);
                approveButton.disabled = false;
            }
            return;
        }

        const activateButton = event.target.closest('[data-activate-seller]');
        if (activateButton) {
            activateButton.disabled = true;
            try {
                await api(`${page.dataset.sellersEndpoint}/${activateButton.dataset.activateSeller}/activate`, 'PATCH');
                showFeedback('Seller activated.');
                await load();
            } catch (error) {
                showError(error);
                activateButton.disabled = false;
            }
            return;
        }

        const deactivateButton = event.target.closest('[data-deactivate-seller]');
        if (!deactivateButton) return;
        const sellerRow = deactivateButton.closest('tr');
        const storeName = sellerRow?.querySelector('.seller-store')?.textContent ?? 'this seller';
        if (!window.confirm(`Deactivate ${storeName}? This hides the seller from active marketplace operations.`)) return;

        deactivateButton.disabled = true;
        try {
            await api(`${page.dataset.sellersEndpoint}/${deactivateButton.dataset.deactivateSeller}`, 'DELETE');
            showFeedback('Seller deactivated.');
            await load();
        } catch (error) {
            showError(error);
            deactivateButton.disabled = false;
        }
    });

    search.addEventListener('input', () => {
        currentPage = 1;
        renderSellers(allSellers);
    });
    previousPage.addEventListener('click', () => { currentPage -= 1; renderSellers(allSellers); });
    nextPage.addEventListener('click', () => { currentPage += 1; renderSellers(allSellers); });
    page.querySelector('[data-sellers-refresh]').addEventListener('click', load);
    page.querySelector('[data-sellers-retry]').addEventListener('click', load);
    load();
})();
