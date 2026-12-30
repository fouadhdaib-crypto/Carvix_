(() => {
    document.querySelectorAll('[data-product-list]').forEach((page) => {
        const endpoint = page.dataset.productsEndpoint;
        const detailUrl = page.dataset.productUrl;
        const loading = page.querySelector('[data-products-loading]');
        const errorBox = page.querySelector('[data-products-error]');
        const errorText = page.querySelector('[data-products-error-text]');
        const grid = page.querySelector('[data-products-grid]');
        const empty = page.querySelector('[data-products-empty]');
        const pagination = page.querySelector('[data-products-pagination]');
        const previous = page.querySelector('[data-products-previous]');
        const next = page.querySelector('[data-products-next]');
        const pageLabel = page.querySelector('[data-products-page]');
        const totalLabel = page.querySelector('[data-products-total]');
        const form = page.querySelector('[data-product-search-form]');
        const smartButton = form?.querySelector('[data-smart-search]');
        const smartStatus = page.querySelector('[data-smart-status]');
        let smartRequest = 0;
        const sort = page.querySelector('[data-products-sort]');
        const brandButtons = [...page.querySelectorAll('[data-brand-filter]')];
        const partButtons = [...page.querySelectorAll('[data-part-filter]')];
        const partFilterSection = page.querySelector('[data-part-filter-section]');
        const selectedBrandLabel = page.querySelector('[data-selected-brand-label]');
        const emptyTitle = empty?.querySelector('h2');
        const emptyText = empty?.querySelector('p');
        const defaultEmptyTitle = emptyTitle?.textContent;
        const defaultEmptyText = emptyText?.textContent;
        let broadenButton = null;
        // The current catalog is small enough to show all active listings at once.
        // The backend limit is 50, and pagination remains available beyond that.
        const perPage = page.dataset.catalog === 'true' ? 50 : 4;
        let currentPage = 1;
        let lastPage = 1;
        let productsOnPage = [];
        let currentParams = new URLSearchParams(window.location.search);
        let selectedBrand = brandButtons.find((button) => button.dataset.brandFilter === currentParams.get('make'))?.dataset.brandFilter || null;
        let selectedPart = selectedBrand ? (partButtons.find((button) => button.dataset.partFilter === currentParams.get('group'))?.dataset.partFilter || 'all') : 'all';
        let totalProducts = 0;
        let loadRequest = 0;

        const node = (tag, className = '', text = null) => {
            const element = document.createElement(tag);
            if (className) element.className = className;
            if (text !== null && text !== undefined) element.textContent = String(text);
            return element;
        };

        const formatPrice = (price, currency) => {
            const value = Number(price);
            if (!Number.isFinite(value)) return `— ${currency || ''}`.trim();
            try {
                return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'JOD' }).format(value);
            } catch {
                return `${value.toFixed(3)} ${currency || ''}`.trim();
            }
        };

        const storageImageUrl = (image) => {
            if (image?.image_path) return `/storage/${encodeURI(String(image.image_path).replace(/^\/+/, ''))}`;
            if (image?.url) {
                try {
                    const parsed = new URL(image.url, window.location.origin);
                    if (parsed.pathname.startsWith('/storage/')) return `${parsed.pathname}${parsed.search}`;
                    return image.url;
                } catch {
                    return image.url;
                }
            }
            return null;
        };

        const productImage = (product) => {
            if (Array.isArray(product.images) && product.images.length) {
                const imageUrl = storageImageUrl(product.images[0]);
                if (imageUrl) return imageUrl;
            }
            if (product.image_path) return `/storage/${String(product.image_path).replace(/^\/+/, '')}`;
            return null;
        };

        const makeProductCard = (product) => {
            const card = node('article', 'shop-product-card');
            const href = detailUrl.replace('__PRODUCT__', encodeURIComponent(product.id));
            const imageLink = node('a', 'shop-product-image');
            imageLink.href = href;
            imageLink.setAttribute('aria-label', `View ${product.name}`);
            const image = node('img');
            image.alt = product.name || 'Car part';
            window.CarvixProductImages.set(image, product, productImage(product));
            image.loading = 'lazy';
            imageLink.append(image, node('span', 'shop-product-tag', String(product.sku || '').startsWith('DEMO-') ? 'DEMO LISTING' : 'ACTIVE LISTING'));

            const copy = node('div', 'shop-product-copy');
            const meta = node('div', 'shop-product-meta', `${product.manufacturer?.name || 'CARVIX LISTING'} · ${product.sku || 'Part number not listed'}`);
            const title = node('a', 'shop-product-name', product.name || 'Car part');
            title.href = href;
            const fit = node('div', 'shop-product-fit');
            const badge = node('span', 'compat-badge compat-badge--unverified');
            badge.append(node('span', '', '?'), document.createTextNode(' Not verified'));
            fit.append(badge);

            const bottom = node('div', 'shop-product-bottom');
            bottom.append(node('strong', 'shop-price', formatPrice(product.price, product.currency)));
            const view = node('a', 'shop-mini-link', 'View part ↗');
            view.href = href;
            bottom.append(view);
            copy.append(meta, title, fit, bottom);
            card.append(imageLink, copy);
            return card;
        };

        const sortVisibleProducts = () => {
            const sorted = [...productsOnPage];
            const direction = sort?.value || 'newest';
            if (direction === 'price-asc') sorted.sort((a, b) => Number(a.price) - Number(b.price));
            if (direction === 'price-desc') sorted.sort((a, b) => Number(b.price) - Number(a.price));
            if (direction === 'name') sorted.sort((a, b) => String(a.name).localeCompare(String(b.name)));
            if (totalLabel) totalLabel.textContent = String(totalProducts);
            renderProducts(sorted);
        };

        const renderProducts = (products) => {
            grid.replaceChildren();
            if (products.length === 0) {
                grid.hidden = true;
                empty.hidden = false;
                if (selectedBrand) {
                    emptyTitle.textContent = `No ${selectedPart === 'all' ? '' : `${selectedPart} `}parts listed for ${selectedBrand}`;
                    emptyText.textContent = 'Try another car make or part group. Products appear here when their vehicle fitment is linked to this make.';
                } else {
                    emptyTitle.textContent = 'No parts found';
                    emptyText.textContent = 'Try another search or clear the category filter.';
                }
                return;
            }
            empty.hidden = true;
            grid.hidden = false;
            products.forEach((product) => grid.append(makeProductCard(product)));
        };

        const scrollToVisibleResults = (requestedTarget = null) => {
            window.requestAnimationFrame(() => {
                const target = requestedTarget || (grid.hidden ? empty : grid);
                if (!target) return;
                const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
            });
        };

        const selectBrand = (button) => {
            const clickedBrand = button.dataset.brandFilter;
            if (selectedBrand === clickedBrand) {
                selectedBrand = null;
                selectedPart = 'all';
            } else {
                selectedBrand = clickedBrand;
                selectedPart = 'all';
            }

            // Browsing a make starts a fresh catalog filter.
            currentParams = new URLSearchParams();
            if (form) form.reset();
            if (smartStatus) smartStatus.hidden = true;
            smartRequest += 1;
            if (smartButton) smartButton.disabled = false;
            brandButtons.forEach((brandButton) => brandButton.setAttribute('aria-pressed', String(brandButton === button && selectedBrand !== null)));
            partButtons.forEach((partButton) => partButton.setAttribute('aria-pressed', String(partButton.dataset.partFilter === 'all')));
            partFilterSection.hidden = selectedBrand === null;
            if (selectedBrandLabel && selectedBrand) selectedBrandLabel.textContent = selectedBrand;
            updateBrowseAddress();
            loadProducts();
            if (selectedBrand) {
                scrollToVisibleResults(partFilterSection);
            } else {
                scrollToVisibleResults(brandButtons[0]?.closest('[data-brand-part-filters]'));
            }
        };

        const selectPart = (button) => {
            selectedPart = button.dataset.partFilter || 'all';
            partButtons.forEach((partButton) => partButton.setAttribute('aria-pressed', String(partButton === button)));
            updateBrowseAddress();
            loadProducts().then(() => scrollToVisibleResults(!errorBox.hidden ? errorBox : (grid.hidden ? empty : grid)));
        };

        const updateBrowseAddress = () => {
            currentPage = 1;
            if (selectedBrand) currentParams.set('make', selectedBrand);
            else currentParams.delete('make');
            if (selectedPart !== 'all') currentParams.set('group', selectedPart);
            else currentParams.delete('group');
            const address = new URL(window.location.href);
            address.search = currentParams.toString();
            window.history.replaceState({}, '', address);
        };

        const buildUrl = () => {
            const params = new URLSearchParams(currentParams);
            params.set('page', String(currentPage));
            params.set('per_page', String(perPage));
            const url = new URL(endpoint, window.location.origin);
            if (params.get('smart') === '1') {
                for (const key of ['part_key', 'part_terms', 'vehicle_brand_id', 'vehicle_model_id', 'vehicle_year']) {
                    if (params.get(key)) url.searchParams.set(key, params.get(key));
                }
            } else {
                const search = params.get('q');
                if (search) url.searchParams.set('search', search);
            }
            const category = params.get('category');
            if (category) url.searchParams.set('category', category);
            if (selectedBrand) url.searchParams.set('vehicle_make', selectedBrand);
            if (selectedPart !== 'all') url.searchParams.set('part_group', selectedPart);
            url.searchParams.set('page', String(currentPage));
            url.searchParams.set('per_page', String(perPage));
            return url.toString();
        };

        const loadProducts = async () => {
            const requestId = ++loadRequest;
            broadenButton?.remove();
            broadenButton = null;
            if (emptyTitle) emptyTitle.textContent = defaultEmptyTitle;
            if (emptyText) emptyText.textContent = defaultEmptyText;
            loading.hidden = false;
            errorBox.hidden = true;
            empty.hidden = true;
            grid.hidden = true;
            if (pagination) pagination.hidden = true;
            try {
                const response = await fetch(buildUrl(), { headers: { Accept: 'application/json' }, cache: 'no-store' });
                const payload = await response.json().catch(() => ({}));
                if (requestId !== loadRequest) return;
                if (!response.ok) throw new Error(payload.message || `Products could not be loaded (${response.status}).`);

                productsOnPage = Array.isArray(payload.data) ? payload.data : [];
                currentPage = Number(payload.meta?.current_page || currentPage);
                lastPage = Number(payload.meta?.last_page || 1);
                totalProducts = Number(payload.meta?.total ?? productsOnPage.length);
                if (totalLabel) totalLabel.textContent = String(payload.meta?.total ?? productsOnPage.length);
                loading.hidden = true;

                if (!productsOnPage.length) {
                    renderProducts([]);
                    const hasVehicle = ['vehicle_brand_id', 'vehicle_model_id', 'vehicle_year'].some((key) => currentParams.has(key));
                    if (selectedBrand && selectedPart !== 'all' && empty) {
                        if (emptyTitle) emptyTitle.textContent = `No ${selectedPart} listings found for ${selectedBrand}`;
                        if (emptyText) emptyText.textContent = 'No active listings match this part group and vehicle make. You can browse all parts linked to this make.';
                        broadenButton = node('button', 'button button--navy', `Show all ${selectedBrand} parts`);
                        broadenButton.type = 'button';
                        broadenButton.addEventListener('click', () => {
                            const allButton = partButtons.find((button) => button.dataset.partFilter === 'all');
                            if (allButton) selectPart(allButton);
                        });
                        empty.append(broadenButton);
                    } else if (currentParams.get('smart') === '1' && hasVehicle && (currentParams.get('part_key') || currentParams.get('part_terms')) && empty) {
                        if (emptyTitle) emptyTitle.textContent = 'No matching fitment links found';
                        if (emptyText) emptyText.textContent = 'Try viewing matching parts without a vehicle filter. Compatibility will need to be checked.';
                        broadenButton = node('button', 'button button--navy', 'Show parts without vehicle filter');
                        broadenButton.type = 'button';
                        broadenButton.addEventListener('click', () => {
                            const broader = new URLSearchParams(currentParams);
                            ['vehicle_brand_id', 'vehicle_model_id', 'vehicle_year'].forEach((key) => broader.delete(key));
                            if (smartStatus) smartStatus.textContent = 'Showing part matches without a vehicle filter. Verify compatibility before buying.';
                            applySearch(broader);
                        });
                        empty.append(broadenButton);
                    }
                    empty.hidden = false;
                    return;
                }

                sortVisibleProducts();
                if (pagination) {
                    pagination.hidden = lastPage <= 1;
                    pageLabel.textContent = `Page ${currentPage} of ${lastPage}`;
                    previous.disabled = currentPage <= 1;
                    next.disabled = currentPage >= lastPage;
                }
            } catch (error) {
                if (requestId !== loadRequest) return;
                loading.hidden = true;
                errorText.textContent = error.message || 'Products could not be loaded.';
                errorBox.hidden = false;
            }
        };

        const applySearch = (params) => {
                currentParams = params;
                currentPage = 1;
                selectedBrand = null;
                selectedPart = 'all';
                brandButtons.forEach((button) => button.setAttribute('aria-pressed', 'false'));
                partButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.partFilter === 'all')));
                if (partFilterSection) partFilterSection.hidden = true;
                const address = new URL(window.location.href);
                address.search = currentParams.toString();
                window.history.replaceState({}, '', address);
                loadProducts().then(() => scrollToVisibleResults(grid.hidden ? empty : grid));
        };

        const formParams = () => {
            const values = new FormData(form);
            const params = new URLSearchParams();
            for (const key of ['q', 'category']) {
                const value = String(values.get(key) || '').trim();
                if (value) params.set(key, value);
            }
            return params;
        };

        if (form) {
            form.elements.q?.addEventListener('input', () => {
                smartRequest += 1;
                if (smartButton) smartButton.disabled = false;
                if (smartStatus) smartStatus.hidden = true;
            });
            form.addEventListener('submit', (event) => {
                event.preventDefault();
                smartRequest += 1;
                if (smartButton) smartButton.disabled = false;
                if (smartStatus) smartStatus.hidden = true;
                applySearch(formParams());
            });
        }

        if (smartStatus && currentParams.get('smart') === '1') {
            smartStatus.hidden = false;
            smartStatus.textContent = 'Smart Search filters are active. Check the listing fitment details before purchasing.';
        }

        smartButton?.addEventListener('click', async () => {
            const params = formParams();
            const query = params.get('q');
            if (!query) {
                smartStatus.hidden = false;
                smartStatus.textContent = 'Enter a part or vehicle to use Smart Search.';
                form.elements.q.focus();
                return;
            }
            const requestId = ++smartRequest;
            smartButton.disabled = true;
            smartStatus.hidden = false;
            smartStatus.textContent = 'Understanding your search with local AI…';
            try {
                const response = await fetch(form.dataset.smartEndpoint, {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                    },
                    body: JSON.stringify({ query }),
                });
                const payload = await response.json().catch(() => ({}));
                if (response.status === 419) throw new Error('Your session has expired. Refresh the page and try again.');
                if (!response.ok) throw new Error(payload.message || 'Smart Search is unavailable. Try regular search.');
                if (requestId !== smartRequest) return;
                const result = payload.data;
                if (result.vehicle_unmatched) {
                    smartStatus.textContent = 'That vehicle could not be matched to the catalog. Try a catalog make and model, or use regular search.';
                    return;
                }
                if (!result.part && !result.vehicle_brand_id && !result.vehicle_model_id && !result.vehicle_year) {
                    smartStatus.textContent = 'The search could not be interpreted. Try regular search.';
                    return;
                }
                params.set('smart', '1');
                if (result.part_key) params.set('part_key', result.part_key);
                else if (result.part) params.set('part_terms', result.part);
                for (const key of ['vehicle_brand_id', 'vehicle_model_id', 'vehicle_year']) {
                    if (result[key]) params.set(key, String(result[key]));
                }
                const summary = [result.part, result.make_name, result.model_name, result.vehicle_year].filter(Boolean).join(' · ');
                smartStatus.textContent = `Smart Search: ${summary}. Results use catalog fitment links; verify the exact version before buying.`;
                applySearch(params);
            } catch (error) {
                if (requestId === smartRequest) smartStatus.textContent = error.message || 'Smart Search is unavailable. Try regular search.';
            } finally {
                if (requestId === smartRequest) smartButton.disabled = false;
            }
        });

        previous?.addEventListener('click', () => { if (currentPage > 1) { currentPage -= 1; loadProducts(); } });
        next?.addEventListener('click', () => { if (currentPage < lastPage) { currentPage += 1; loadProducts(); } });
        brandButtons.forEach((button) => button.addEventListener('click', () => selectBrand(button)));
        partButtons.forEach((button) => button.addEventListener('click', () => selectPart(button)));
        sort?.addEventListener('change', sortVisibleProducts);
        page.querySelector('[data-products-retry]')?.addEventListener('click', loadProducts);
        brandButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.brandFilter === selectedBrand)));
        partButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.partFilter === selectedPart)));
        if (partFilterSection) partFilterSection.hidden = !selectedBrand;
        if (selectedBrandLabel && selectedBrand) selectedBrandLabel.textContent = selectedBrand;
        loadProducts();
    });
})();
