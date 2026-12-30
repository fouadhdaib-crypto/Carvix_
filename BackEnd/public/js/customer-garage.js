(() => {
    const page = document.querySelector('[data-customer-garage]');
    if (!page) return;

    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
    const loading = page.querySelector('[data-garage-loading]');
    const errorBox = page.querySelector('[data-garage-error]');
    const errorText = page.querySelector('[data-garage-error-text]');
    const loginLink = page.querySelector('[data-garage-login]');
    const list = page.querySelector('[data-garage-list]');
    const empty = page.querySelector('[data-garage-empty]');

    const make = (tag, className = '', text = null) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== null) element.textContent = String(text);
        return element;
    };

    const request = async (url, method = 'GET') => {
        const response = await fetch(url, {
            method,
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-CSRF-TOKEN': csrf },
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            const error = new Error(payload.message || `Request failed (${response.status}).`);
            error.status = response.status;
            throw error;
        }
        return payload;
    };

    const render = (vehicles) => {
        list.replaceChildren();
        vehicles.forEach((vehicle) => {
            const card = make('article', 'shop-panel garage-card');
            const head = make('div', 'garage-card-head');
            const copy = make('div');
            copy.append(make('span', 'eyebrow eyebrow--orange', vehicle.is_active ? 'ACTIVE VEHICLE' : 'SAVED VEHICLE'));
            copy.append(make('h2', 'garage-card-title', `${vehicle.year} ${vehicle.brand?.name || 'Vehicle'} ${vehicle.model?.name || ''}`.trim()));
            const specs = [vehicle.engine_code, vehicle.trim].filter(Boolean).join(' · ');
            copy.append(make('p', 'garage-card-specs', specs || 'Engine and trim not listed'));
            head.append(copy, make('span', 'shop-icon-large', '🚘'));
            head.lastChild.setAttribute('aria-hidden', 'true');
            card.append(head);

            if (!vehicle.trim || !vehicle.engine_code) {
                const note = make('div', 'shop-notice', 'Some engine or trim details are missing. Fitment may show as possible or not verified.');
                card.append(note);
            } else {
                card.append(make('p', 'garage-card-note', 'Vehicle details are saved for fitment checks. The fit badge on each listing explains how closely it matches.'));
            }

            const actions = make('div', 'shop-vehicle-actions');
            if (vehicle.is_active) {
                const active = make('span', 'shop-vehicle-active');
                active.setAttribute('aria-current', 'true');
                active.append(make('span', '', '✓'), document.createTextNode(' Active vehicle'));
                actions.append(active);
            } else {
                const activate = make('button', 'button button--navy shop-vehicle-action', 'Set as active');
                activate.type = 'button';
                activate.addEventListener('click', async () => {
                    activate.disabled = true;
                    try {
                        await request(page.dataset.activeUrl.replace('__CAR__', encodeURIComponent(vehicle.id)), 'PATCH');
                        await loadVehicles();
                    } catch (error) { showActionError(error); activate.disabled = false; }
                });
                actions.append(activate);
            }

            const edit = make('a', 'shop-vehicle-action shop-vehicle-action--secondary', 'Edit vehicle');
            edit.href = page.dataset.editUrl.replace('__CAR__', encodeURIComponent(vehicle.id));
            actions.append(edit);

            const remove = make('button', 'shop-vehicle-action shop-vehicle-action--danger', 'Remove');
            remove.type = 'button';
            remove.addEventListener('click', async () => {
                if (!window.confirm(`Remove ${vehicle.year} ${vehicle.brand?.name || ''} ${vehicle.model?.name || ''} from your garage?`)) return;
                remove.disabled = true;
                try {
                    await request(page.dataset.deleteUrl.replace('__CAR__', encodeURIComponent(vehicle.id)), 'DELETE');
                    await loadVehicles();
                } catch (error) { showActionError(error); remove.disabled = false; }
            });
            actions.append(remove);
            card.append(actions);
            list.append(card);
        });
    };

    const showActionError = (error) => {
        loading.hidden = true;
        errorText.textContent = error.message || 'The vehicle could not be updated.';
        loginLink.hidden = error.status !== 401;
        errorBox.hidden = false;
    };

    async function loadVehicles() {
        loading.hidden = false;
        loading.textContent = 'Loading your vehicles…';
        errorBox.hidden = true;
        empty.hidden = true;
        list.hidden = true;
        try {
            const payload = await request(page.dataset.carsEndpoint);
            const vehicles = Array.isArray(payload.data) ? payload.data : [];
            loading.hidden = true;
            if (!vehicles.length) {
                empty.hidden = false;
                return;
            }
            render(vehicles);
            list.hidden = false;
        } catch (error) {
            loading.hidden = true;
            errorText.textContent = error.status === 401 ? 'Sign in to view and manage your garage.' : error.message || 'Your vehicles could not be loaded.';
            loginLink.hidden = error.status !== 401;
            errorBox.hidden = false;
        }
    }

    page.querySelector('[data-garage-retry]').addEventListener('click', loadVehicles);
    loadVehicles();
})();
