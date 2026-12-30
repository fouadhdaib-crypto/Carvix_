(() => {
    const menu = document.querySelector('[data-shop-menu]');
    const nav = document.querySelector('[data-shop-nav]');
    menu?.addEventListener('click', () => {
        const open = menu.getAttribute('aria-expanded') !== 'true';
        menu.setAttribute('aria-expanded', String(open));
        nav?.classList.toggle('is-open', open);
    });

    const cartLink = document.querySelector('[data-cart-link]');
    const cartCount = document.querySelector('[data-cart-count]');
    const updateCartCount = (count) => {
        if (cartCount) cartCount.textContent = String(Number(count) || 0);
        if (cartLink) cartLink.setAttribute('aria-label', `Shopping cart, ${Number(count) || 0} items`);
    };
    const refreshCartCount = async () => {
        if (!cartLink?.dataset.cartEndpoint) return;
        try {
            const response = await fetch(cartLink.dataset.cartEndpoint, {
                credentials: 'same-origin',
                cache: 'no-store',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!response.ok) return;
            const payload = await response.json();
            updateCartCount(payload.data?.item_count || 0);
        } catch {
            // Keep the page usable if the cart API is temporarily unavailable.
        }
    };
    document.addEventListener('carvix:cart-updated', (event) => updateCartCount(event.detail?.itemCount));
    refreshCartCount();

    document.querySelectorAll('[data-shop-logout]').forEach((form) => {
        form.addEventListener('submit', async (event) => {
            event.preventDefault();
            const button = form.querySelector('button[type="submit"]');
            const originalText = button?.textContent || 'Sign out';
            if (button) {
                button.disabled = true;
                button.textContent = 'Signing out…';
            }
            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    body: new FormData(form),
                });
                if (!response.ok) {
                    const payload = await response.json().catch(() => ({}));
                    throw new Error(payload.message || 'Sign out failed. Please try again.');
                }
                window.location.assign(form.dataset.redirect || '/');
            } catch (error) {
                if (button) {
                    button.disabled = false;
                    button.textContent = originalText;
                }
                notify(error.message || 'Sign out failed. Please try again.');
            }
        });
    });

    document.querySelectorAll('[data-qty-plus], [data-qty-minus]').forEach((button) => {
        button.addEventListener('click', () => {
            const input = button.closest('[data-quantity]')?.querySelector('[data-qty-value]');
            if (!input) return;
            const delta = button.hasAttribute('data-qty-plus') ? 1 : -1;
            input.value = Math.max(Number(input.min || 1), Math.min(Number(input.max || 99), Number(input.value || 1) + delta));
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
    });

    document.querySelectorAll('[data-wishlist-toggle]').forEach((button) => {
        button.addEventListener('click', (event) => {
            event.preventDefault();
            button.classList.toggle('is-saved');
            button.textContent = button.classList.contains('is-saved') ? '♥' : '♡';
            notify(button.classList.contains('is-saved') ? 'Added to your wishlist.' : 'Removed from your wishlist.');
        });
    });

    document.querySelectorAll('[data-confirm-remove]').forEach((button) => button.addEventListener('click', () => {
        const row = button.closest('[data-cart-row]');
        const confirmDialog = document.querySelector('[data-remove-dialog]');
        if (confirmDialog && row) {
            confirmDialog.dataset.pendingRow = row.dataset.cartRow;
            confirmDialog.showModal();
        } else row?.remove();
    }));
    document.querySelector('[data-confirm-remove-yes]')?.addEventListener('click', () => {
        const id = document.querySelector('[data-remove-dialog]')?.dataset.pendingRow;
        document.querySelector(`[data-cart-row="${id}"]`)?.remove();
        document.querySelector('[data-remove-dialog]')?.close();
        notify('Item removed from your sample cart.');
    });

    document.querySelectorAll('[data-tab-button]').forEach((button) => button.addEventListener('click', () => {
        const group = button.closest('[data-tabs]');
        group?.querySelectorAll('[data-tab-button]').forEach((tab) => { tab.setAttribute('aria-selected', String(tab === button)); });
        group?.querySelectorAll('[data-tab-panel]').forEach((panel) => { panel.hidden = panel.dataset.tabPanel !== button.dataset.tabButton; });
    }));

    document.querySelectorAll('[data-filter-toggle]').forEach((button) => button.addEventListener('click', () => {
        button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
        button.nextElementSibling?.toggleAttribute('hidden');
    }));

    document.querySelectorAll('[data-vehicle-activate]').forEach((button) => button.addEventListener('click', () => {
        document.querySelectorAll('[data-vehicle-activate]').forEach((item) => {
            item.disabled = item === button;
            item.textContent = item === button ? 'Active vehicle' : 'Set as active';
            item.closest('.shop-panel')?.querySelector('.eyebrow')?.replaceChildren(document.createTextNode(item === button ? 'ACTIVE VEHICLE' : 'SAVED VEHICLE'));
        });
        notify('Active vehicle changed in this sample view.');
    }));

    document.querySelectorAll('[data-language]').forEach((button) => button.addEventListener('click', () => {
        document.querySelectorAll('[data-language]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        const arabic = button.textContent.includes('العربية');
        document.documentElement.lang = arabic ? 'ar' : 'en';
        document.documentElement.dir = arabic ? 'rtl' : 'ltr';
        notify(arabic ? 'RTL preview enabled.' : 'English LTR preview enabled.');
    }));

    document.querySelectorAll('[data-notification-read]').forEach((button) => button.addEventListener('click', () => {
        button.closest('.shop-notification')?.classList.remove('is-unread');
        button.textContent = 'Read';
        button.disabled = true;
    }));
    document.querySelector('[data-mark-read]')?.addEventListener('click', () => {
        document.querySelectorAll('.shop-notification').forEach((item) => item.classList.remove('is-unread'));
        document.querySelectorAll('[data-notification-read]').forEach((button) => { button.textContent = 'Read'; button.disabled = true; });
    });

    document.querySelectorAll('[data-order-filter]').forEach((button) => button.addEventListener('click', () => {
        document.querySelectorAll('[data-order-filter]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        const filter = button.textContent.trim();
        document.querySelectorAll('.shop-table tbody tr').forEach((row) => { row.hidden = filter !== 'All' && !row.textContent.includes(filter); });
    }));

    document.querySelectorAll('[data-demo-submit]').forEach((form) => form.addEventListener('submit', (event) => {
        event.preventDefault();
        const success = form.querySelector('[data-demo-success]');
        if (success) success.hidden = false;
        notify('Sample interaction only. No information was submitted.');
    }));

    document.querySelectorAll('[data-dialog-open]').forEach((button) => button.addEventListener('click', () => document.getElementById(button.dataset.dialogOpen)?.showModal()));
    document.querySelectorAll('[data-dialog-close]').forEach((button) => button.addEventListener('click', () => button.closest('dialog')?.close()));

    function notify(message) {
        const toast = document.querySelector('[data-shop-toast]');
        if (!toast) return;
        toast.textContent = message;
        toast.hidden = false;
        window.clearTimeout(notify.timer);
        notify.timer = window.setTimeout(() => { toast.hidden = true; }, 2800);
    }
})();
