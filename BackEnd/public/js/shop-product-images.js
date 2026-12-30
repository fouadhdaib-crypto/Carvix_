// Illustrative images for listings without a usable uploaded photo.
window.CarvixProductImages = (() => {
    const generic = '/images/carvix-engine.jpg';
    const directory = '/images/parts/defaults/';
    const fallback = (product = {}) => {
        const name = String(product.name || '').toLowerCase();
        if (/air\s*filter|فلتر (هواء|هوا)|فلتر الهواء/.test(name)) return directory + 'air-filter.png';
        if (/brake\s*(rotor|disc)|brake rotor|دسك فرامل|هوب فرامل/.test(name)) return directory + 'brake-rotor.png';
        if (/coilover|coil.over|suspension strut|مساعد لولبي/.test(name)) return directory + 'coilover.png';
        if (/turbocharger|turbo charger|turbo assembly|تيربو|توربو/.test(name)) return directory + 'turbocharger.png';
        const category = String(product.category || '').toLowerCase();
        const categoryImages = {
            brakes: directory + 'brake-rotor.png',
            filters: directory + 'air-filter.png',
            suspension: directory + 'coilover.png',
            electrical: '/images/parts/electrical-generated.png',
            cooling: '/images/parts/cooling.jpg',
            lighting: '/images/parts/lighting-upload.jpg',
            wheels: '/images/parts/wheels-upload.webp',
            transmission: '/images/parts/transmission.jpg',
            engine: '/images/parts/engine-upload.jpg',
        };
        if (categoryImages[category]) return categoryImages[category];
        return generic;
    };

    const set = (image, product, preferred) => {
        const substitute = fallback(product);
        const markIllustration = () => {
            image.dataset.illustration = 'true';
            if (image.alt) image.alt = `Illustrative image for ${product?.name || 'car part'}`;
        };
        delete image.dataset.illustration;
        image.onerror = () => {
            if (image.getAttribute('src') === substitute && substitute === generic) {
                image.onerror = null;
                return;
            }
            if (image.dataset.illustration === 'true') {
                image.onerror = null;
                image.src = generic;
                return;
            }
            markIllustration();
            image.src = substitute;
        };
        // Seeded catalog photos are illustrations; use the supplied defaults where available.
        const demoPlaceholder = preferred && preferred.includes('/demo-catalog/') && substitute.startsWith(directory);
        if (!preferred || preferred === substitute || preferred === generic || demoPlaceholder) {
            markIllustration();
            image.src = substitute;
        } else {
            image.src = preferred;
        }
    };
    return { fallback, set };
})();
