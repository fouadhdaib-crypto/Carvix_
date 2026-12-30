(() => {
    const form = document.querySelector('[data-save-address]');
    if (!form) return;
    const error = form.querySelector('[data-address-error]');
    const button = form.querySelector('button[type="submit"]');
    const editId = new URLSearchParams(window.location.search).get('edit');
    const loadAddress = async () => {
        if (!editId) return;
        button.disabled = true;
        try {
            if (!/^\d+$/.test(editId)) throw new Error('Invalid address.');
            const response = await fetch(form.action + '/' + editId, {
                credentials: 'same-origin', headers: { Accept: 'application/json' },
            });
            if (!response.ok) throw new Error('Address could not be loaded.');
            const { data } = await response.json();
            for (const field of ['label', 'name', 'phone', 'city', 'address', 'district', 'notes']) {
                form.elements[field].value = data[field] || '';
            }
            form.elements.is_default.checked = Boolean(data.is_default);
            button.disabled = false;
        } catch (failure) {
            error.textContent = failure.message;
            error.hidden = false;
        }
    };
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        button.disabled = true;
        error.hidden = true;
        const data = Object.fromEntries(new FormData(form));
        data.is_default = form.elements.is_default.checked;
        delete data._token;
        try {
            const response = await fetch(editId ? form.action + '/' + editId : form.action, {
                method: editId ? 'PUT' : 'POST', credentials: 'same-origin',
                headers: {
                    Accept: 'application/json', 'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify(data),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(Object.values(result.errors || {}).flat().join(' ') || result.message || 'Could not save address.');
            window.location.assign(form.dataset.returnUrl);
        } catch (failure) {
            error.textContent = failure.message;
            error.hidden = false;
            button.disabled = false;
        }
    });
    loadAddress();
})();
