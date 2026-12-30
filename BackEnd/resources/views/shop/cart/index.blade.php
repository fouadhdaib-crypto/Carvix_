@extends('layouts.shop')
@section('title','Shopping cart')
@section('content')
<x-shop.breadcrumb :items="['Shopping cart'=>null]" />
<x-shop.page-header eyebrow="YOUR CART" title="Shopping cart" text="Review the current product prices and quantities before checkout." />
<section data-customer-cart data-cart-endpoint="{{ url('/api/customer/cart') }}" data-items-endpoint="{{ url('/api/customer/cart/items') }}">
    <p class="shop-notice" role="status" data-cart-loading>Loading your cart…</p>
    <div class="shop-alert shop-alert--error" role="alert" data-cart-error hidden><strong data-cart-error-title>Cart could not be loaded.</strong><p data-cart-error-text></p><a class="button button--orange" href="{{ route('login') }}" data-cart-login hidden>Sign in</a><button class="shop-link" type="button" data-cart-retry>Try again</button></div>
    <div class="shop-alert shop-alert--warning" role="status" data-cart-stock-warning hidden>Some items are unavailable or their quantity is above the available stock. Update or remove those items before checkout.</div>
    <section class="shop-empty" data-cart-empty hidden><span class="shop-empty-icon" aria-hidden="true">＋</span><h2>Your cart is empty</h2><p>Browse active parts and add one when you are ready.</p><a class="button button--orange" href="{{ route('shop.search') }}">Browse parts</a></section>
    <div class="shop-two-col shop-cart-layout" data-cart-content hidden>
        <section class="shop-panel">
            <div class="shop-table-wrap"><table class="shop-table"><thead><tr><th scope="col">Part</th><th scope="col">Price</th><th scope="col">Quantity</th><th scope="col">Total</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody data-cart-rows></tbody></table></div>
            <div class="shop-alert shop-alert--info">Product availability can change. The current stock is shown for each item.</div>
        </section>
        <aside class="shop-panel" aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Order summary</h2><div data-cart-totals></div><p class="shop-notice">Shipping and tax are calculated at checkout.</p><a class="button button--orange shop-full-button shop-mt-14" href="{{ route('shop.checkout') }}" data-cart-checkout>Continue to checkout <span aria-hidden="true">↗</span></a><a class="shop-link shop-block shop-mt-14" href="{{ route('shop.search') }}">Continue shopping</a></aside>
    </div>
</section>
<dialog class="shop-dialog" data-remove-dialog aria-labelledby="remove-title"><h2 id="remove-title">Remove item from cart?</h2><p data-remove-item-name></p><div class="shop-form-actions"><button class="shop-quiet-button" type="button" data-dialog-close>Keep item</button><button class="button button--orange" type="button" data-confirm-remove-yes>Remove item</button></div></dialog>
@endsection
@push('scripts')<script src="{{ asset('js/shop-cart.js') }}?v=2" defer></script>@endpush
