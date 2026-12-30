(() => {
    const page = document.querySelector('[data-seller-dashboard]');
    if (!page) return;

    const rows = page.querySelector('[data-submission-rows]');
    const errorBox = page.querySelector('[data-dashboard-error]');
    const errorText = page.querySelector('[data-dashboard-error-text]');
    const retry = page.querySelector('[data-dashboard-retry]');
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';

    const element = (tag, text, className = '') => {
        const node = document.createElement(tag);
        node.textContent = text;
        if (className) node.className = className;
        return node;
    };

    const showState = (text) => {
        const row = document.createElement('tr');
        const cell = element('td', text, 'seller-state');
        cell.colSpan = 4;
        row.append(cell);
        rows.replaceChildren(row);
    };

    const formatDate = (value) => {
        const date = new Date(value);
        return value && !Number.isNaN(date.getTime())
            ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date) : '—';
    };

    const render = (data) => {
        page.querySelectorAll('[data-count]').forEach((counter) => {
            counter.textContent = String(data.counts?.[counter.dataset.count] ?? 0);
        });

        if (!data.recent_submissions?.length) {
            showState('No product submissions yet. Add a product to get started.');
            return;
        }

        rows.replaceChildren(...data.recent_submissions.map((product) => {
            const row = document.createElement('tr');
            const name = document.createElement('td');
            const title = element('div', product.name || 'Product', 'seller-product');
            title.append(element('small', product.sku || 'No SKU'));
            name.append(title);
            const fitment = element('td', product.vehicle_fitment?.join(', ') || 'Not specified');
            const date = element('td', formatDate(product.submitted_at));
            const status = {
                approved: ['Approved', 'approved'],
                rejected: ['Needs changes', 'changes'],
                pending: ['Pending review', 'pending'],
            }[product.status] || ['Pending review', 'pending'];
            const badge = document.createElement('td');
            badge.append(element('span', status[0], `seller-status ${status[1]}`));
            row.append(name, fitment, date, badge);
            return row;
        }));
    };

    const load = async () => {
        errorBox.hidden = true;
        showState('Loading submissions…');
        retry.disabled = true;
        try {
            const response = await fetch(page.dataset.endpoint, {
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': csrf },
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok || !result.data) throw new Error(result.message || 'Dashboard could not be loaded.');
            render(result.data);
        } catch (error) {
            showState('Submissions could not be loaded.');
            errorText.textContent = error.message;
            errorBox.hidden = false;
        } finally {
            retry.disabled = false;
        }
    };

    retry.addEventListener('click', load);
    load();
})();
