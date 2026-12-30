(() => {
    const page = document.querySelector('[data-address-list]');
    if (!page) return;
    const cards = page.querySelector('[data-address-cards]');
    const message = page.querySelector('[data-address-message]');
    const csrf = document.querySelector('meta[name="csrf-token"]').content;
    const node = (tag, text, className = '') => {
        const item = document.createElement(tag);
        item.textContent = text;
        item.className = className;
        return item;
    };
    const request = async (url, method = 'GET') => {
        const response = await fetch(url, {
            method, credentials: 'same-origin', headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrf },
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(response.status === 401 ? 'Sign in to view addresses.' : result.message || 'Address request failed.');
        return result;
    };
    const action = (label, callback) => {
        const button = node('button', label, 'shop-quiet-button');
        button.type = 'button';
        button.addEventListener('click', async () => {
            button.disabled = true;
            try { await callback(); await load(); }
            catch (error) { message.textContent = error.message; button.disabled = false; }
        });
        return button;
    };
    const load = async () => {
        const result = await request(page.dataset.endpoint);
        cards.replaceChildren();
        message.textContent = result.data.length ? '' : 'No saved addresses yet.';
        result.data.forEach((address) => {
            const card = node('article', '', 'shop-panel');
            card.append(node('span', address.label || 'Address', 'eyebrow eyebrow--orange'));
            card.append(node('h2', address.name));
            card.append(node('p', [address.address, address.city, address.phone].filter(Boolean).join(' · ')));
            if (address.is_default) card.append(node('span', 'Default', 'order-badge order-badge--delivered'));
            const actions = node('div', '', 'shop-form-actions');
            const edit = node('a', 'Edit', 'shop-quiet-button');
            edit.href = page.dataset.editUrl + '?edit=' + address.id;
            actions.append(edit, action('Delete', async () => {
                if (!window.confirm('Delete this address?')) return;
                await request(page.dataset.endpoint + '/' + address.id, 'DELETE');
            }));
            if (!address.is_default) actions.append(action('Set as default', () => request(page.dataset.endpoint + '/' + address.id + '/default', 'PATCH')));
            card.append(actions);
            cards.append(card);
        });
    };
    load().catch((error) => { message.textContent = error.message; });
})();
