(() => {
    const page = document.querySelector('[data-seller-products]');
    if (!page) return;

    const productsEndpoint = page.dataset.productsEndpoint;
    const vehicleOptionsEndpoint = page.dataset.vehicleOptionsEndpoint;
    const storeEndpoint = page.dataset.storeEndpoint;
    const analyzeImageEndpoint = page.dataset.analyzeImageEndpoint;
    const form = page.querySelector('[data-product-form]');
    const rows = page.querySelector('[data-product-rows]');
    const search = page.querySelector('[data-product-search]');
    const filter = page.querySelector('[data-product-filter]');
    const message = page.querySelector('[data-product-message]');
    const imageInput = page.querySelector('#product-images');
    const preview = page.querySelector('[data-image-preview]');
    const imageMessage = page.querySelector('[data-image-message]');
    const analyzeButton = page.querySelector('[data-analyze-product-image]');
    const aiResult = page.querySelector('[data-ai-result]');
    const aiSummary = page.querySelector('[data-ai-summary]');
    const applyAiButton = page.querySelector('[data-apply-ai-suggestion]');
    const aiVehicleResult = page.querySelector('[data-ai-vehicle-result]');
    const aiVehicleSummary = page.querySelector('[data-ai-vehicle-summary]');
    const applyAiVehicle = page.querySelector('[data-apply-ai-vehicle]');
    const aiPriceResult = page.querySelector('[data-ai-price-result]');
    const aiPriceSummary = page.querySelector('[data-ai-price-summary]');
    const applyAiPrice = page.querySelector('[data-apply-ai-price]');
    const manufacturerSelect = page.querySelector('[data-product-manufacturer]');
    const aiBrandField = page.querySelector('[data-ai-brand-field]');
    const aiBrand = page.querySelector('[data-ai-brand]');
    const existingImages = page.querySelector('[data-existing-images]');
    const makeSelect = page.querySelector('[data-vehicle-make]');
    const modelSelect = page.querySelector('[data-vehicle-model]');
    const variantSelect = page.querySelector('[data-vehicle-variants]');
    const submitButton = page.querySelector('[data-submit-product]');
    const cancelButton = page.querySelector('[data-cancel-edit]');
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || '';

    let products = [];
    let brands = [];
    let editingProduct = null;
    let previewUrls = [];
    let manufacturers = [];
    let aiSuggestion = null;
    let aiVehicle = null;
    let aiPrice = null;

    const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
    })[character]);

    const api = async (url, options = {}) => {
        const headers = {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRF-TOKEN': csrfToken,
            ...(options.headers || {}),
        };

        const response = await fetch(url, {
            credentials: 'same-origin',
            ...options,
            headers,
        });
        const result = response.status === 204 ? {} : await response.json().catch(() => ({}));

        if (!response.ok) {
            const errors = Object.values(result.errors || {}).flat();
            throw new Error(errors.join(' ') || result.message || 'The request could not be completed.');
        }

        return result;
    };

    const statusInfo = (product) => {
        if (product.status === 'approved' || (product.status === 'active' && product.is_active)) {
            return { label: 'Approved', className: 'approved', key: 'approved' };
        }
        if (['rejected', 'needs_changes'].includes(product.status)) {
            return { label: 'Needs changes', className: 'changes', key: 'rejected' };
        }
        return { label: 'Pending review', className: 'pending', key: 'pending' };
    };

    const fitmentText = (product) => {
        const variants = product.car_variants || [];
        if (!variants.length) return 'Universal / not specified';
        return [...new Set(variants.map((variant) => {
            const model = variant.car_model;
            if (!model) return variant.trim || 'Vehicle fitment';
            return `${model.brand?.name || ''} ${model.name || ''}`.trim();
        }))].join(', ');
    };

    const render = () => {
        const term = search.value.trim().toLowerCase();
        const selectedStatus = filter.value;
        const visible = products.filter((product) => {
            const status = statusInfo(product).key;
            const matchesStatus = selectedStatus === 'all' || status === selectedStatus;
            const matchesTerm = `${product.name} ${product.sku} ${product.category || ''}`.toLowerCase().includes(term);
            return matchesStatus && matchesTerm;
        });

        rows.innerHTML = visible.length ? visible.map((product) => {
            const status = statusInfo(product);
            const cover = product.images?.[0]?.url;
            const image = cover
                ? `<img src="${escapeHtml(cover)}" alt="" style="width:42px;height:42px;object-fit:cover;border-radius:8px">`
                : '<span class="seller-note-icon" style="width:42px;height:42px">▧</span>';

            return `<tr>
                <td><div style="display:flex;align-items:center;gap:10px">${image}<div class="seller-product">${escapeHtml(product.name)}<small>${escapeHtml(product.sku)} · ${escapeHtml(product.category || 'Uncategorized')}</small></div></div></td>
                <td>${escapeHtml(fitmentText(product))}</td>
                <td>${escapeHtml(product.currency)} ${Number(product.price).toFixed(3)}</td>
                <td>${escapeHtml(product.stock_quantity)}</td>
                <td><span class="seller-status ${status.className}">${status.label}</span></td>
                <td><div style="display:flex;gap:6px"><button class="seller-button secondary" type="button" data-edit-product="${product.id}">Edit</button><button class="seller-button secondary" type="button" data-delete-product="${product.id}" style="color:#b42318">Delete</button></div></td>
            </tr>`;
        }).join('') : '<tr><td colspan="6" style="text-align:center;padding:28px;color:#8793a5">No products match this view.</td></tr>';

        const counts = {
            total: products.length,
            pending: products.filter((product) => statusInfo(product).key === 'pending').length,
            approved: products.filter((product) => statusInfo(product).key === 'approved').length,
            rejected: products.filter((product) => statusInfo(product).key === 'rejected').length,
        };
        Object.entries(counts).forEach(([key, count]) => {
            const counter = page.querySelector(`[data-count="${key}"]`);
            if (counter) counter.textContent = count;
        });
    };

    const setMessage = (text, isError = false) => {
        if (!message) return;
        message.textContent = text;
        message.style.color = isError ? '#c84646' : '#16885b';
    };

    const loadProducts = async () => {
        rows.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:#8793a5">Loading your products…</td></tr>';
        const result = await api(productsEndpoint);
        products = result.data || [];
        render();
    };

    const loadVehicleOptions = async () => {
        const result = await api(vehicleOptionsEndpoint);
        brands = result.data || [];
        makeSelect.innerHTML = '<option value="">Select vehicle make</option>' + brands.map((brand) => `<option value="${brand.id}">${escapeHtml(brand.name)}</option>`).join('');
    };

    const loadManufacturers = async () => {
        const result = await api(storeEndpoint);
        manufacturers = result.data?.manufacturers || [];
        manufacturerSelect.replaceChildren(new Option('Select assigned manufacturer', ''));
        manufacturers.forEach((manufacturer) => manufacturerSelect.add(new Option(manufacturer.name, manufacturer.id)));
    };

    const showAiSuggestion = (suggestion, vehicle, price) => {
        aiSuggestion = suggestion;
        aiPrice = price;
        aiPriceResult.hidden = false;
        applyAiPrice.hidden = !price;
        if (price && price.sample_count > 0) {
            aiPriceSummary.textContent = `${price.price} ${price.currency} · ${price.basis} · ${price.sample_count} listing(s). Range: ${price.min}–${price.max} ${price.currency}. Review before using.`;
        } else if (price) {
            aiPriceSummary.textContent = `AI estimate: ${price.min}–${price.max} ${price.currency}. Suggested midpoint: ${price.price} ${price.currency}. ${price.basis}. ${price.assumption || ''} Check actual market prices and condition.`;
        } else {
            aiPriceSummary.textContent = 'Price could not be estimated reliably. Enter the part number and analyze again, or set the price manually.';
        }
        aiVehicle = vehicle;
        aiVehicleResult.hidden = !vehicle;
        if (vehicle) {
            aiVehicleSummary.textContent = [
                `Possible make: ${vehicle.make_name}`,
                `Model: ${vehicle.model_name || 'Not identified'}`,
                `Evidence: ${suggestion.vehicle_evidence || 'Check the photo'}`,
                'Select compatible versions only after checking the part number and fitment data.',
            ].join('\n');
            aiVehicleSummary.style.whiteSpace = 'pre-line';
        }
        const lines = [
            `Part number: ${suggestion.part_number || 'Not clearly visible'}`,
            `Brand: ${suggestion.brand || 'Not identified'}`,
            `Suggested name: ${suggestion.product_name || 'Not identified'}`,
            `Category: ${suggestion.category || 'Not identified'}`,
            `Confidence: ${suggestion.confidence || 'low'}`,
            ...(suggestion.notes || []).map((note) => `Note: ${note}`),
        ];
        aiSummary.textContent = lines.join('\n');
        aiSummary.style.whiteSpace = 'pre-line';
        aiBrand.textContent = suggestion.brand || 'No brand could be identified from the image.';
        aiBrandField.hidden = !suggestion.brand;
        aiResult.hidden = false;
    };

    const setAiScanning = (isScanning) => {
        const firstPreview = preview.querySelector('.seller-image-preview-card');
        if (firstPreview) {
            if (isScanning) {
                firstPreview.dataset.aiScanning = 'true';
                firstPreview.setAttribute('aria-label', 'AI is scanning this image');
            } else {
                delete firstPreview.dataset.aiScanning;
                firstPreview.removeAttribute('aria-label');
            }
        }
        analyzeButton.setAttribute('aria-busy', String(isScanning));
    };

    analyzeButton.addEventListener('click', async () => {
        const image = imageInput.files?.[0];
        if (!image) {
            imageMessage.textContent = 'Choose a product photo first. AI will analyze the first selected photo.';
            imageMessage.style.color = '#c84646';
            imageInput.focus();
            return;
        }
        if (image.size > 4 * 1024 * 1024) {
            imageMessage.textContent = 'The image must be 4 MB or smaller.';
            imageMessage.style.color = '#c84646';
            return;
        }

        analyzeButton.disabled = true;
        analyzeButton.textContent = 'Analyzing photo…';
        setAiScanning(true);
        aiResult.hidden = true;
        aiPriceResult.hidden = true;
        aiVehicleResult.hidden = true;
        imageMessage.textContent = 'Scanning the photo with Qwen on this computer…';
        imageMessage.style.color = '#64748b';
        const body = new FormData();
        body.append('image', image);
        if (form.elements.sku.value.trim()) body.append('sku', form.elements.sku.value.trim());

        try {
            const result = await api(analyzeImageEndpoint, { method: 'POST', body });
            showAiSuggestion(result.data.suggestion, result.data.vehicle_suggestion, result.data.price_suggestion);
            imageMessage.textContent = result.message || 'Review the suggestions before applying them.';
        } catch (error) {
            imageMessage.textContent = error.message;
            imageMessage.style.color = '#c84646';
        } finally {
            setAiScanning(false);
            analyzeButton.disabled = false;
            analyzeButton.textContent = '✦ Analyze first photo with local AI';
        }
    });

    applyAiButton.addEventListener('click', () => {
        if (!aiSuggestion) return;
        if (aiSuggestion.product_name) form.elements.name.value = aiSuggestion.product_name;
        if (aiSuggestion.part_number) form.elements.sku.value = aiSuggestion.part_number;
        if (aiSuggestion.description) form.elements.description.value = aiSuggestion.description;
        if (aiSuggestion.category && [...form.elements.category.options].some((option) => option.value === aiSuggestion.category)) {
            form.elements.category.value = aiSuggestion.category;
        }
        if (aiSuggestion.brand) {
            const matchedManufacturer = manufacturers.find((manufacturer) => manufacturer.name.trim().toLowerCase() === aiSuggestion.brand.trim().toLowerCase());
            if (matchedManufacturer) manufacturerSelect.value = String(matchedManufacturer.id);
        }
        setMessage('Suggestions applied. Review every field, then submit the product.');
    });

    applyAiVehicle.addEventListener('click', () => {
        if (!aiVehicle) return;
        if (variantSelect.querySelector('input:checked') && !window.confirm('Replace the current vehicle selection?')) return;
        makeSelect.value = String(aiVehicle.make_id);
        populateModels(aiVehicle.make_id, aiVehicle.model_id || '');
        setMessage('Possible vehicle selected. Verify the model and choose compatible versions manually.');
    });

    applyAiPrice.addEventListener('click', () => {
        if (!aiPrice) return;
        if (form.elements.price.value && !window.confirm('Replace the current price and currency?')) return;
        form.elements.price.value = aiPrice.price;
        form.elements.currency.value = aiPrice.currency;
        setMessage('Suggested price applied. Review it before submitting.');
    });

    const populateModels = (brandId, selectedModelId = '') => {
        const brand = brands.find((item) => String(item.id) === String(brandId));
        const models = brand?.models || [];
        modelSelect.innerHTML = '<option value="">Select vehicle model</option>' + models.map((model) => `<option value="${model.id}">${escapeHtml(model.name)}</option>`).join('');
        modelSelect.disabled = models.length === 0;
        if (selectedModelId) modelSelect.value = String(selectedModelId);
        populateVariants(modelSelect.value);
    };

    const populateVariants = (modelId, selectedIds = []) => {
        const brand = brands.find((item) => String(item.id) === String(makeSelect.value));
        const model = brand?.models.find((item) => String(item.id) === String(modelId));
        const variants = model?.variants || [];
        // Group identical displayed versions while retaining previously selected IDs on edit.
        const groups = new Map();
        variants.forEach((variant) => {
            const key = JSON.stringify([variant.trim, variant.year_from, variant.year_to, variant.engine_code, variant.body_type, variant.drivetrain, variant.transmission]);
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key).push(variant);
        });
        variantSelect.replaceChildren();
        if (!groups.size) {
            const empty = document.createElement('span');
            empty.className = 'seller-muted';
            empty.textContent = 'No versions are listed for this model.';
            variantSelect.append(empty);
            return;
        }
        const selected = new Set(selectedIds.map(String));
        groups.forEach((group) => {
            const saved = group.filter((variant) => selected.has(String(variant.id)));
            const label = document.createElement('label');
            label.className = 'seller-variant-choice';
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.name = 'variant_ids[]';
            checkbox.value = String((saved[0] || group[0]).id);
            checkbox.checked = saved.length > 0;
            const caption = document.createElement('span');
            caption.textContent = group[0].label || 'Vehicle version';
            label.append(checkbox, caption);
            variantSelect.append(label);
            saved.slice(1).forEach((variant) => {
                const extra = document.createElement('input');
                extra.type = 'hidden';
                extra.name = 'variant_ids[]';
                extra.value = String(variant.id);
                checkbox.addEventListener('change', () => { extra.disabled = !checkbox.checked; });
                variantSelect.append(extra);
            });
        });
    };

    const showExistingImages = (images = []) => {
        existingImages.innerHTML = images.length
            ? `<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px">${images.map((image) => `<label style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid #e2e8f0;border-radius:8px"><img src="${escapeHtml(image.url)}" alt="Product image" style="width:45px;height:45px;object-fit:cover;border-radius:5px"><input type="checkbox" name="remove_image_ids[]" value="${image.id}"> Remove</label>`).join('')}</div>`
            : '';
    };

    const clearImagePreview = () => {
        previewUrls.forEach((url) => URL.revokeObjectURL(url));
        previewUrls = [];
        preview.replaceChildren();
        if (imageMessage) {
            imageMessage.textContent = '';
            imageMessage.style.color = '#8894a6';
        }
    };

    const resetForm = () => {
        form.reset();
        editingProduct = null;
        const heading = page.querySelector('[data-form-heading]');
        if (heading) heading.textContent = 'Add a product';
        submitButton.textContent = 'Submit product for review';
        imageInput.required = true;
        cancelButton.hidden = true;
        clearImagePreview();
        aiSuggestion = null;
        aiVehicle = null;
        aiVehicleResult.hidden = true;
        aiPrice = null;
        aiPriceResult.hidden = true;
        aiResult.hidden = true;
        aiBrandField.hidden = true;
        aiBrand.textContent = '';
        manufacturerSelect.value = '';
        existingImages.innerHTML = '';
        modelSelect.innerHTML = '<option value="">Select vehicle model</option>';
        modelSelect.disabled = true;
        variantSelect.innerHTML = '<span class="seller-muted">Select a vehicle model first.</span>';
        if (message) message.textContent = '';
    };

    const beginEdit = (product) => {
        resetForm();
        editingProduct = product;
        page.querySelector('[data-form-heading]').textContent = `Edit ${product.name}`;
        submitButton.textContent = 'Save changes and resubmit';
        imageInput.required = false;
        cancelButton.hidden = false;
        form.elements.name.value = product.name || '';
        const categorySelect = form.elements.category;
        const savedCategory = product.category || '';
        if (savedCategory && ![...categorySelect.options].some((option) => option.value === savedCategory)) {
            const legacyOption = document.createElement('option');
            legacyOption.value = savedCategory;
            legacyOption.textContent = `${savedCategory} (existing category)`;
            categorySelect.append(legacyOption);
        }
        categorySelect.value = savedCategory;
        form.elements.sku.value = product.sku || '';
        form.elements.description.value = product.description || '';
        form.elements.price.value = product.price || '';
        form.elements.currency.value = product.currency || 'JOD';
        form.elements.stock_quantity.value = product.stock_quantity ?? '';
        if (product.manufacturer_id) manufacturerSelect.value = String(product.manufacturer_id);
        showExistingImages(product.images || []);

        const firstVariant = product.car_variants?.[0];
        const firstModel = firstVariant?.car_model;
        if (firstModel) {
            makeSelect.value = String(firstModel.brand_id);
            populateModels(firstModel.brand_id, firstModel.id);
            populateVariants(firstModel.id, product.car_variants.map((variant) => variant.id));
        }

        location.hash = 'product-submission';
        form.querySelector('[name="name"]').focus({ preventScroll: true });
    };

    imageInput.addEventListener('change', () => {
        const files = [...imageInput.files];
        clearImagePreview();
        aiSuggestion = null;
        aiVehicle = null;
        aiVehicleResult.hidden = true;
        aiPrice = null;
        aiPriceResult.hidden = true;
        aiResult.hidden = true;
        aiBrandField.hidden = true;
        if (files.length > 8) {
            imageInput.value = '';
            if (imageMessage) {
                imageMessage.textContent = 'Choose no more than 8 images.';
                imageMessage.style.color = '#c84646';
            }
            return;
        }

        files.forEach((file) => {
            const card = document.createElement('div');
            card.className = 'seller-image-preview-card';

            const image = document.createElement('img');
            image.alt = `Preview of ${file.name}`;
            const url = URL.createObjectURL(file);
            previewUrls.push(url);
            image.src = url;

            const caption = document.createElement('span');
            caption.textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB`;
            card.append(image, caption);
            preview.append(card);
        });

        if (files.some((file) => file.size > 4 * 1024 * 1024)) {
            if (imageMessage) {
                imageMessage.textContent = 'Each image must be 4 MB or smaller.';
                imageMessage.style.color = '#c84646';
            }
        } else if (files.length) {
            if (imageMessage) {
                imageMessage.textContent = `${files.length} image${files.length === 1 ? '' : 's'} selected.`;
                imageMessage.style.color = '#8894a6';
            }
        }
    });

    makeSelect.addEventListener('change', () => populateModels(makeSelect.value));
    modelSelect.addEventListener('change', () => populateVariants(modelSelect.value));
    search.addEventListener('input', render);
    filter.addEventListener('change', render);
    cancelButton.addEventListener('click', resetForm);

    rows.addEventListener('click', async (event) => {
        const editButton = event.target.closest('[data-edit-product]');
        const deleteButton = event.target.closest('[data-delete-product]');

        if (editButton) {
            const product = products.find((item) => String(item.id) === editButton.dataset.editProduct);
            if (product) beginEdit(product);
        }

        if (deleteButton) {
            const product = products.find((item) => String(item.id) === deleteButton.dataset.deleteProduct);
            if (!product || !window.confirm(`Delete “${product.name}” and its uploaded images?`)) return;
            try {
                await api(`${productsEndpoint}/${product.id}`, { method: 'DELETE' });
                await loadProducts();
                setMessage('Product deleted.');
            } catch (error) {
                window.alert(error.message);
            }
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!editingProduct && !manufacturerSelect.value) {
            setMessage('Select a manufacturer assigned to your seller account.', true);
            manufacturerSelect.focus();
            return;
        }
        if (!form.reportValidity()) return;
        if (imageInput.files.length > 8 || [...imageInput.files].some((file) => file.size > 4 * 1024 * 1024)) {
            setMessage('Choose up to 8 images, with each image no larger than 4 MB.', true);
            return;
        }

        const body = new FormData(form);
        if (editingProduct) {
            body.append('_method', 'PUT');
            body.append('replace_fitment', '1');
        }
        submitButton.disabled = true;
        setMessage(editingProduct ? 'Saving product…' : 'Uploading product…');

        try {
            await api(editingProduct ? `${productsEndpoint}/${editingProduct.id}` : productsEndpoint, {
                method: editingProduct ? 'POST' : 'POST',
                body,
            });
            resetForm();
            await loadProducts();
            setMessage('Product saved and placed in pending review.');
        } catch (error) {
            setMessage(error.message, true);
        } finally {
            submitButton.disabled = false;
        }
    });

    Promise.all([loadProducts(), loadVehicleOptions(), loadManufacturers()]).catch((error) => {
        rows.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:28px;color:#c84646">${escapeHtml(error.message)}</td></tr>`;
    });
})();
