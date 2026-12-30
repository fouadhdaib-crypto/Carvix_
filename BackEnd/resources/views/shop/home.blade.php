@extends('layouts.shop')
@section('title', 'Shop auto parts')
@section('content')
<section class="shop-hero"><div><span class="eyebrow"><i></i> YOUR CAR. THE RIGHT PART.</span><h1>Parts that fit.<br><em>Roads that go.</em></h1><p>Shop carefully listed parts from independent sellers. Start with your vehicle to make compatibility easier to check.</p><div class="shop-hero-actions"><a class="button button--orange button--large" href="{{ route('shop.search') }}">Browse parts <span aria-hidden="true">↗</span></a><a class="shop-button-secondary" href="{{ route('shop.garage') }}">Open my garage</a></div></div><div class="shop-hero-visual"><img src="{{ asset('images/carvix-engine.jpg') }}" alt="Precision automotive engine components"></div></section>
<x-shop.vehicle-selector />
<section data-product-list data-products-endpoint="{{ url('/api/products') }}" data-product-url="{{ route('shop.product', '__PRODUCT__') }}" data-cart-count-endpoint="{{ url('/api/customer/cart') }}" data-catalog="true">
    <section class="shop-panel catalog-search-panel" aria-labelledby="home-smart-title">
        <h2 id="home-smart-title">Carvix Smart Search</h2>
        <p>Search in Arabic or English, for example فلتر زيت تويوتا كامري.</p>
        <form class="catalog-search-form" data-product-search-form data-smart-endpoint="{{ route('api.products.smart-search') }}">
            <label class="shop-field" for="home-smart-query">Part or vehicle
                <input id="home-smart-query" name="q" type="search" maxlength="100" placeholder="e.g. Toyota Camry oil filter" value="{{ request('q') }}">
            </label>
            <div class="catalog-search-actions">
                <button type="submit" class="button button--orange">Search</button>
                <button type="button" class="button button--navy" data-smart-search>✦ Smart Search</button>
            </div>
        </form>
        <p class="shop-notice" data-smart-status role="status" aria-live="polite" hidden></p>
    </section>
    @include('shop.partials.brand-part-filters')
    <div class="shop-section-title"><div><span class="eyebrow eyebrow--orange">ACTIVE LISTINGS</span><h2>Parts for your next repair.</h2><p>Browse active listings. Select a car make or part category to narrow the list.</p></div><a class="shop-link" href="{{ route('shop.search') }}">Open catalog ↗</a></div>
    <p class="shop-notice" role="status" data-products-loading>Loading active products…</p>
    <div class="shop-alert shop-alert--error" role="alert" data-products-error hidden><span data-products-error-text>Products could not be loaded.</span><button type="button" class="shop-link" data-products-retry>Try again</button></div>
    <div class="shop-grid shop-grid-4" data-products-grid hidden></div>
    <section class="shop-empty" data-products-empty hidden><span class="shop-empty-icon" aria-hidden="true">⌕</span><h2>No active products yet</h2><p>There are no active listings to show right now.</p></section>
    <nav class="shop-pagination" aria-label="Product pages" data-products-pagination hidden>
        <button type="button" aria-label="Previous page" data-products-previous>‹</button>
        <span aria-live="polite" data-products-page>Page 1</span>
        <button type="button" aria-label="Next page" data-products-next>›</button>
    </nav>
</section>
<x-shop.alert type="info" title="Fitment information">Only “Confirmed fit” means the listing data matches your saved vehicle. Compatibility never blocks a purchase.</x-shop.alert>
@endsection
@push('scripts')<script src="{{ asset('js/shop-products.js') }}?v=browse2" defer></script>@endpush
