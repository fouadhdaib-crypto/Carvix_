const shell = document.querySelector('[data-app-shell]');
const searchInput = document.querySelector('.global-search input');

document.querySelector('[data-sidebar-open]')?.addEventListener('click', () => {
    shell?.classList.add('sidebar-open');
});

document.querySelector('[data-sidebar-close]')?.addEventListener('click', () => {
    shell?.classList.remove('sidebar-open');
});

document.querySelectorAll('.sidebar .nav-link').forEach((link) => {
    link.addEventListener('click', () => shell?.classList.remove('sidebar-open'));
});

const accountMenu = document.querySelector('[data-account-menu]');
const accountMenuToggle = accountMenu?.querySelector('[data-account-menu-toggle]');
const accountMenuPanel = accountMenu?.querySelector('[data-account-menu-panel]');

accountMenuToggle?.addEventListener('click', () => {
    const isOpen = accountMenuToggle.getAttribute('aria-expanded') === 'true';
    accountMenuToggle.setAttribute('aria-expanded', String(!isOpen));
    accountMenuPanel.hidden = isOpen;
});

document.addEventListener('click', (event) => {
    if (accountMenu && !accountMenu.contains(event.target)) {
        accountMenuToggle?.setAttribute('aria-expanded', 'false');
        if (accountMenuPanel) accountMenuPanel.hidden = true;
    }
});

document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput?.focus();
    }

    if (event.key === 'Escape') {
        shell?.classList.remove('sidebar-open');
        searchInput?.blur();
        accountMenuToggle?.setAttribute('aria-expanded', 'false');
        if (accountMenuPanel) accountMenuPanel.hidden = true;
    }
});



//logout
const logoutForm = document.querySelector('[data-logout-form]');

logoutForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const response = await fetch(logoutForm.action, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: new FormData(logoutForm),
    });

    if (response.ok) {
        window.location.href = logoutForm.dataset.redirect;
    }
});