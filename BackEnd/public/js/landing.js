(() => {
    const loader = document.querySelector('[data-landing-loader]');
    if (loader) {
        const startedAt = performance.now();
        let dismissed = false;
        const dismissLoader = () => {
            if (dismissed) return;
            dismissed = true;
            const minimumDisplay = 2500;
            const wait = Math.max(0, minimumDisplay - (performance.now() - startedAt));
            window.setTimeout(() => {
                loader.classList.add('is-leaving');
                window.setTimeout(() => loader.remove(), 450);
            }, wait);
        };

        if (document.readyState === 'complete') {
            dismissLoader();
        } else {
            window.addEventListener('load', dismissLoader, { once: true });
        }
        window.setTimeout(dismissLoader, 5500);
    }

    const menuToggle = document.querySelector('[data-menu-toggle]');
    const mainNav = document.querySelector('[data-main-nav]');

    menuToggle?.addEventListener('click', () => {
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!expanded));
        mainNav?.closest('.nav-row')?.classList.toggle('is-open', !expanded);
    });

    mainNav?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            menuToggle?.setAttribute('aria-expanded', 'false');
            mainNav.closest('.nav-row')?.classList.remove('is-open');
        });
    });

    const makeSelect = document.querySelector('[data-make]');
    const modelSelect = document.querySelector('[data-model]');
    const variantSelect = document.querySelector('[data-variant]');
    const vehicleSubmit = document.querySelector('[data-vehicle-submit]');
    const vehicleDataEl = document.getElementById('vehicle-data');

    if (makeSelect && modelSelect && variantSelect && vehicleDataEl) {
        let vehicles = [];
        try {
            vehicles = JSON.parse(vehicleDataEl.textContent || '[]');
        } catch {
            vehicles = [];
        }

        const resetOptions = (select, label) => {
            select.replaceChildren(new Option(label, ''));
        };

        makeSelect.addEventListener('change', () => {
            const make = vehicles.find((item) => String(item.id) === makeSelect.value);
            resetOptions(modelSelect, 'Choose model');
            resetOptions(variantSelect, 'Choose version');
            modelSelect.disabled = !make;
            variantSelect.disabled = true;
            vehicleSubmit.disabled = true;

            make?.models?.forEach((model) => modelSelect.add(new Option(model.name, model.id)));
        });

        modelSelect.addEventListener('change', () => {
            const make = vehicles.find((item) => String(item.id) === makeSelect.value);
            const model = make?.models?.find((item) => String(item.id) === modelSelect.value);
            resetOptions(variantSelect, 'Choose version');
            variantSelect.disabled = !model || model.variants.length === 0;
            vehicleSubmit.disabled = true;

            model?.variants?.forEach((variant) => {
                variantSelect.add(new Option(variant.label || 'Standard version', variant.id));
            });
        });

        variantSelect.addEventListener('change', () => {
            vehicleSubmit.disabled = !variantSelect.value;
        });
    }

    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                currentObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -25px 0px' });

        revealItems.forEach((item, index) => {
            item.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
            observer.observe(item);
        });
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }
})();
