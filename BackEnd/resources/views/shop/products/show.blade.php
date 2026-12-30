@extends('layouts.shop')
@section('title', 'Product details')
@section('content')
<section data-product-detail
    data-product-id="{{ $slug }}"
    data-product-endpoint="{{ url('/api/products/__PRODUCT__') }}"
    data-products-endpoint="{{ url('/api/products') }}"
    data-cars-endpoint="{{ url('/api/customer/cars') }}"
    data-cart-items-endpoint="{{ url('/api/customer/cart/items') }}"
    data-search-url="{{ route('shop.search') }}"
    data-sign-in-url="{{ route('login') }}">
    <p class="shop-notice" role="status" data-product-loading>Loading product details…</p>
    <div class="shop-alert shop-alert--error" role="alert" data-product-error hidden><strong data-product-error-title>Product could not be loaded.</strong><p data-product-error-text></p><a class="button button--orange" data-product-back href="{{ route('shop.search') }}">Browse products</a><a class="button button--navy" data-product-login href="{{ route('login') }}" hidden>Sign in</a></div>
    <div data-product-content hidden>
        <nav class="shop-breadcrumb" aria-label="Breadcrumb"><a href="{{ route('shop.home') }}">Home</a><span aria-hidden="true"> / </span><a href="{{ route('shop.search') }}">Shop parts</a><span aria-hidden="true"> / </span><span data-product-breadcrumb>Product</span></nav>
        <div class="shop-two-col">
            <section class="shop-panel" aria-label="Product photos"><div class="shop-detail-gallery"><div class="shop-thumbs" data-product-thumbnails aria-label="Product photos"></div><div class="shop-main-image"><img data-product-main-image src="{{ asset('images/carvix-engine.jpg') }}" alt="Product photo"></div></div></section>
            <section class="shop-panel">
                <span class="eyebrow eyebrow--orange" data-product-brand></span>
                <h1 class="shop-product-title" data-product-name></h1>
                <p>Part number / SKU: <strong data-product-sku></strong></p>
                <div class="shop-product-fit" data-product-fit></div>
                <div class="shop-compat-panel"><div><strong>What does this fit status mean?</strong><p data-product-fit-note>Compatibility will be checked against your active vehicle when available.</p></div></div>
                <p data-product-description></p>
                <div class="shop-product-bottom"><span class="shop-price" data-product-price></span><span data-product-stock></span></div>
                <p>Sold by <strong data-product-seller></strong></p>
                <form class="shop-form-actions" data-add-to-cart-form>
                    <div class="shop-quantity" data-product-quantity><button type="button" aria-label="Decrease quantity" data-product-minus>−</button><input type="number" min="1" value="1" aria-label="Product quantity" data-product-quantity-value><button type="button" aria-label="Increase quantity" data-product-plus>+</button></div>
                    <button type="submit" class="button button--orange" data-product-add>Add to cart</button>
                </form>
                <p class="shop-alert shop-alert--success" role="status" data-product-success hidden></p>
                <p class="shop-alert shop-alert--error" role="alert" data-product-action-error hidden></p>
            </section>
        </div>
        <section class="shop-panel" data-tabs>
            <div class="shop-tabs" role="tablist" aria-label="Product information"><button type="button" role="tab" aria-selected="true" data-tab-button="details">Details</button><button type="button" role="tab" aria-selected="false" data-tab-button="fitment">Compatibility</button></div>
            <div class="shop-tab-panel" role="tabpanel" data-tab-panel="details"><dl class="shop-spec-list" data-product-specs></dl></div>
            <div class="shop-tab-panel" role="tabpanel" data-tab-panel="fitment" hidden><p data-product-fitment-list></p></div>
        </section>
        <section><div class="shop-section-title"><div><span class="eyebrow eyebrow--orange">MORE PARTS</span><h2>Continue browsing</h2></div><a class="shop-link" data-product-category-link href="{{ route('shop.search') }}">See all products ↗</a></div></section>
    </div>
</section>
@endsection
@push('scripts')<script src="{{ asset('js/shop-product.js') }}" defer></script>@endpush
