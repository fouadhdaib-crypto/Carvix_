@extends('layouts.shop')
@section('title', 'Search parts')
@section('content')
<x-shop.breadcrumb :items="['Search parts' => null]" />
<x-shop.page-header eyebrow="CARVIX CATALOG" title="Find the right part." text="Choose a car make, narrow by part group, then open a listing to see its details." />
<section data-product-list
    data-products-endpoint="{{ url('/api/products') }}"
    data-product-url="{{ route('shop.product', '__PRODUCT__') }}"
    data-cart-count-endpoint="{{ url('/api/customer/cart') }}"
    data-catalog="true">
    @include('shop.partials.brand-part-filters')
    <section class="shop-panel catalog-search-panel" aria-labelledby="catalog-search-title">
        <h2 id="catalog-search-title">Search products</h2>
        <form class="catalog-search-form" data-product-search-form data-smart-endpoint="{{ route('api.products.smart-search') }}">
            <label class="shop-field" for="catalog-search">Name, part number, or category
                <input id="catalog-search" name="q" type="search" maxlength="100" placeholder="e.g. brake pads" value="{{ request('q') }}">
            </label>
            <label class="shop-field" for="catalog-category">Category
                <input id="catalog-category" name="category" type="search" maxlength="120" placeholder="e.g. Brakes" value="{{ request('category') }}">
            </label>
            <div class="catalog-search-actions">
                <button type="submit" class="button button--orange">Apply search</button>
                <button type="button" class="button button--navy" data-smart-search>✦ Smart Search</button>
                <a href="{{ route('shop.search') }}" class="shop-link">Clear</a>
            </div>
        </form>
        <p class="shop-notice" data-smart-status role="status" aria-live="polite" hidden></p>
    </section>
    <section class="catalog-results" aria-label="Product results" data-products-results>
            <div class="shop-panel shop-toolbar">
                <span><strong data-products-total>—</strong> active parts</span>
                <label class="shop-field" for="catalog-sort">Sort visible results
                    <select id="catalog-sort" data-products-sort><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name</option></select>
                </label>
            </div>
            <p class="shop-notice" role="status" data-products-loading>Loading active products…</p>
            <div class="shop-alert shop-alert--error" role="alert" data-products-error hidden><span data-products-error-text>Products could not be loaded.</span> <button type="button" class="shop-link" data-products-retry>Try again</button></div>
            <div class="shop-grid shop-grid-3" data-products-grid hidden></div>
            <section class="shop-empty" data-products-empty hidden><span class="shop-empty-icon" aria-hidden="true">⌕</span><h2>No parts found</h2><p>Try another search or clear the category filter.</p><a class="button button--orange" href="{{ route('shop.search') }}">Clear filters</a></section>
            <nav class="shop-pagination" aria-label="Product pages" data-products-pagination hidden>
                <button type="button" aria-label="Previous page" data-products-previous>‹</button>
                <span aria-live="polite" data-products-page>Page 1</span>
                <button type="button" aria-label="Next page" data-products-next>›</button>
            </nav>
    </section>
</section>
@endsection
@push('scripts')<script src="{{ asset('js/shop-products.js') }}?v=browse2" defer></script>@endpush
