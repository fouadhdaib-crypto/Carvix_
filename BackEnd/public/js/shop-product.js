(() => {
    const page = document.querySelector('[data-product-detail]');
    if (!page) return;

    const loading = page.querySelector('[data-product-loading]');
    const errorBox = page.querySelector('[data-product-error]');
    const errorTitle = page.querySelector('[data-product-error-title]');
    const errorText = page.querySelector('[data-product-error-text]');
    const loginLink = page.querySelector('[data-product-login]');
    const content = page.querySelector('[data-product-content]');
    const mainImage = page.querySelector('[data-product-main-image]');
    const thumbnails = page.querySelector('[data-product-thumbnails]');
    const quantity = page.querySelector('[data-product-quantity-value]');
    const addButton = page.querySelector('[data-product-add]');
    const success = page.querySelector('[data-product-success]');
    const actionError = page.querySelector('[data-product-action-error]');
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
    let product = null;

    const node = (tag, className = '', text = null) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== null && text !== undefined) element.textContent = String(text);
        return element;
    };

    const money = (value, currency) => {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return `— ${currency || ''}`.trim();
        try {
            return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency || 'JOD' }).format(amount);
        } catch {
            return `${amount.toFixed(3)} ${currency || ''}`.trim();
        }
    };

    const slugify = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const resolveProductId = async () => {
        const routeValue = page.dataset.productId;
        if (/^\d+$/.test(routeValue)) return routeValue;

        const query = routeValue.replace(/-/g, ' ');
        const url = new URL(page.dataset.productsEndpoint, window.location.origin);
        url.searchParams.set('per_page', '50');
        const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Could not find this product.');
        const products = Array.isArray(payload.data) ? payload.data : [];
        const exact = products.find((item) => slugify(item.name) === routeValue);
        if (exact) return String(exact.id);

        const tokens = query.toLowerCase().split(/\s+/).filter(Boolean).map((token) => {
            if (token.length > 4 && token.endsWith('s')) return token.slice(0, -1);
            return token;
        });
        const match = products.find((item) => {
            const searchable = `${item.name || ''} ${item.sku || ''}`.toLowerCase();
            return tokens.every((token) => searchable.includes(token));
        });
        if (!match) throw new Error('This product URL does not match an active product. Open the item from the shop results.');
        return String(match.id);
    };

    const loadActiveVehicle = async () => {
        try {
            const response = await fetch(page.dataset.carsEndpoint, {
                credentials: 'same-origin',
                cache: 'no-store',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!response.ok) return null;
            const payload = await response.json();
            const cars = Array.isArray(payload.data) ? payload.data : [];
            return cars.find((car) => car.is_active) || null;
        } catch {
            return null;
        }
    };

    const getFitment = (vehicle, variants) => {
        if (!vehicle || !Array.isArray(variants) || variants.length === 0) return 'unverified';
        const exact = variants.find((variant) => Number(variant.id) === Number(vehicle.variant_id));
        if (exact) return 'confirmed';

        const modelId = Number(vehicle.model?.id);
        const year = Number(vehicle.year);
        const possible = variants.some((variant) => {
            const sameModel = Number(variant.model_id) === modelId;
            const start = Number(variant.year_from || 0);
            const end = variant.year_to === null ? Number.MAX_SAFE_INTEGER : Number(variant.year_to);
            return sameModel && year >= start && year <= end;
        });
        if (possible) return 'possible';
        return 'incompatible';
    };

    const fitmentCopy = (state, vehicle) => {
        if (state === 'confirmed') return `The listing includes the exact vehicle variant saved in your garage${vehicle ? ` (${vehicle.year} ${vehicle.brand?.name || ''} ${vehicle.model?.name || ''})` : ''}. Check the product details before ordering.`;
        if (state === 'possible') return 'The product lists a variant from the same model and year range, but the exact trim or engine is different. Confirm with the seller before ordering.';
        if (state === 'incompatible') return 'The listed vehicle variants do not match your active vehicle. You can still purchase this item, but check with the seller first.';
        return 'No active vehicle or catalog fitment is available to verify this listing. Check the part number and ask the seller if needed.';
    };

    const renderBadge = (state) => {
        const labels = { confirmed: ['✓', 'Confirmed fit'], possible: ['◷', 'Possible fit'], incompatible: ['×', 'Incompatible'], unverified: ['?', 'Not verified'] };
        const [icon, label] = labels[state] || labels.unverified;
        const badge = node('span', `compat-badge compat-badge--${state}`);
        badge.append(node('span', '', icon), document.createTextNode(` ${label}`));
        return badge;
    };

    const imageList = () => {
        const images = Array.isArray(product.images) ? product.images.map((image) => {
            if (image.image_path) return `/storage/${encodeURI(String(image.image_path).replace(/^\/+/, ''))}`;
            if (image.url) {
                try {
                    const parsed = new URL(image.url, window.location.origin);
                    if (parsed.pathname.startsWith('/storage/')) return `${parsed.pathname}${parsed.search}`;
                    return image.url;
                } catch {
                    return image.url;
                }
            }
            return null;
        }).filter(Boolean) : [];
        if (images.length) return images;
        if (product.image_path) return [`/storage/${String(product.image_path).replace(/^\/+/, '')}`];
        return [window.CarvixProductImages.fallback(product)];
    };

    const renderGallery = () => {
        const images = imageList();
        thumbnails.replaceChildren();
        mainImage.alt = `${product.name} product photo`;
        window.CarvixProductImages.set(mainImage, product, images[0]);
        images.forEach((src, index) => {
            const button = node('button');
            button.type = 'button';
            button.setAttribute('aria-label', `Show product photo ${index + 1}`);
            button.setAttribute('aria-pressed', String(index === 0));
            const image = node('img');
            image.alt = '';
            window.CarvixProductImages.set(image, product, src);
            image.loading = 'lazy';
            button.append(image);
            button.addEventListener('click', () => {
                mainImage.alt = `${product.name} product photo ${index + 1}`;
                window.CarvixProductImages.set(mainImage, product, src);
                thumbnails.querySelectorAll('button').forEach((thumbnail) => thumbnail.setAttribute('aria-pressed', String(thumbnail === button)));
            });
            thumbnails.append(button);
        });
    };

    const addSpec = (list, label, value) => {
        if (value === null || value === undefined || value === '') return;
        const row = node('div');
        row.append(node('dt', '', label), node('dd', '', value));
        list.append(row);
    };

    const renderProduct = async () => {
        page.querySelector('[data-product-breadcrumb]').textContent = product.name || 'Product';
        page.querySelector('[data-product-brand]').textContent = `${product.manufacturer?.name || 'CARVIX LISTING'} · ${product.category || 'AUTO PART'}`;
        page.querySelector('[data-product-name]').textContent = product.name || 'Car part';
        page.querySelector('[data-product-sku]').textContent = product.sku || 'Not listed';
        page.querySelector('[data-product-description]').textContent = product.description || 'The seller has not added a product description.';
        page.querySelector('[data-product-price]').textContent = money(product.price, product.currency);
        const stock = Number(product.stock_quantity) || 0;
        page.querySelector('[data-product-stock]').textContent = stock > 0 ? `✓ ${stock} available` : 'Currently out of stock';
        page.querySelector('[data-product-seller]').textContent = product.seller?.store_name || 'Seller';
        const vehicle = await loadActiveVehicle();
        const variants = Array.isArray(product.car_variants) ? product.car_variants : [];
        // Demo catalog links are illustrative and cannot confirm real fitment.
        const fit = String(product.sku || '').startsWith('DEMO-') ? 'unverified' : getFitment(vehicle, variants);
        page.querySelector('[data-product-fit]').replaceChildren(renderBadge(fit));
        page.querySelector('[data-product-fit-note]').textContent = String(product.sku || '').startsWith('DEMO-')
            ? 'Demo listing. Vehicle links are illustrative; actual compatibility has not been verified.'
            : fitmentCopy(fit, vehicle);

        const specs = page.querySelector('[data-product-specs]');
        specs.replaceChildren();
        addSpec(specs, 'Category', product.category);
        addSpec(specs, 'Part number / SKU', product.sku);
        addSpec(specs, 'Manufacturer', product.manufacturer?.name);
        addSpec(specs, 'Seller', product.seller?.store_name);
        addSpec(specs, 'Available stock', stock);
        addSpec(specs, 'Currency', product.currency);

        const fitmentText = variants.length
            ? variants.map((variant) => {
                const model = variant.car_model;
                const brand = model?.brand?.name;
                const years = `${variant.year_from || ''}${variant.year_to ? `–${variant.year_to}` : '+'}`;
                return [brand, model?.name, variant.trim, years, variant.engine_code].filter(Boolean).join(' · ');
            }).join(' | ')
            : 'The seller has not listed vehicle compatibility for this part.';
        page.querySelector('[data-product-fitment-list]').textContent = fitmentText;
        const categoryLink = page.querySelector('[data-product-category-link]');
        if (product.category) categoryLink.href = `${page.dataset.searchUrl}?category=${encodeURIComponent(product.category)}`;

        renderGallery();
        quantity.max = String(Math.max(1, stock));
        quantity.value = '1';
        addButton.disabled = stock < 1;
        addButton.textContent = stock > 0 ? 'Add to cart' : 'Out of stock';
    };

    const showLoadError = (error) => {
        loading.hidden = true;
        content.hidden = true;
        errorTitle.textContent = error.status === 401 ? 'Sign in required' : 'Product could not be loaded.';
        errorText.textContent = error.message || 'Please return to the catalog and try again.';
        loginLink.hidden = error.status !== 401;
        errorBox.hidden = false;
    };

    const loadProduct = async () => {
        loading.hidden = false;
        errorBox.hidden = true;
        content.hidden = true;
        try {
            const id = await resolveProductId();
            const response = await fetch(page.dataset.productEndpoint.replace('__PRODUCT__', encodeURIComponent(id)), { headers: { Accept: 'application/json' }, cache: 'no-store' });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                const error = new Error(payload.message || `Product could not be loaded (${response.status}).`);
                error.status = response.status;
                throw error;
            }
            product = payload.data;
            await renderProduct();
            loading.hidden = true;
            content.hidden = false;
        } catch (error) {
            showLoadError(error);
        }
    };

    const addToCart = async () => {
        success.hidden = true;
        actionError.hidden = true;
        addButton.disabled = true;
        try {
            const response = await fetch(page.dataset.cartItemsEndpoint, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrf,
                },
                body: JSON.stringify({ product_id: product.id, quantity: Number(quantity.value) }),
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                const validation = Object.values(payload.errors || {}).flat().join(' ');
                const error = new Error(validation || payload.message || `Could not add item (${response.status}).`);
                error.status = response.status;
                throw error;
            }
            document.dispatchEvent(new CustomEvent('carvix:cart-updated', { detail: { itemCount: payload.data?.item_count || 0 } }));
            success.textContent = 'Added to your cart.';
            success.hidden = false;
        } catch (error) {
            actionError.textContent = error.status === 401 ? 'Sign in before adding products to your cart.' : error.message || 'Could not add this product to your cart.';
            actionError.hidden = false;
            if (error.status === 401) {
                const signIn = node('a', 'shop-link', ' Sign in');
                signIn.href = page.dataset.signInUrl;
                actionError.append(signIn);
            }
        } finally {
            addButton.disabled = Number(product.stock_quantity) < 1;
        }
    };

    page.querySelector('[data-add-to-cart-form]').addEventListener('submit', (event) => {
        event.preventDefault();
        if (!product || Number(quantity.value) < 1) return;
        addToCart();
    });
    page.querySelector('[data-product-minus]').addEventListener('click', () => { quantity.value = String(Math.max(1, Number(quantity.value) - 1)); });
    page.querySelector('[data-product-plus]').addEventListener('click', () => { quantity.value = String(Math.min(Number(quantity.max), Number(quantity.value) + 1)); });
    loadProduct();
})();
