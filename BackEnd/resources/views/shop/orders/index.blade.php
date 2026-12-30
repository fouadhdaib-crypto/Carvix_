@extends('layouts.shop')

@section('title', 'My orders')

@section('content')
<section data-customer-orders
    data-orders-endpoint="{{ url('/api/customer/orders') }}"
    data-order-detail-url="{{ route('shop.orders.show', '__ORDER__') }}">
    <x-shop.breadcrumb :items="['My orders' => null]" />
    <x-shop.page-header eyebrow="ORDER HISTORY" title="My orders" text="Review your purchases and follow their payment and fulfillment status." />

    <section class="shop-panel" aria-label="Filter orders">
        <div class="shop-form-grid">
            <label class="shop-field" for="customer-order-search">Search by order number
                <input id="customer-order-search" type="search" placeholder="e.g. CVX-2026-004182" autocomplete="off" data-order-search>
            </label>
            <label class="shop-field" for="customer-order-status">Status
                <select id="customer-order-status" data-order-status>
                    <option value="">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </label>
        </div>
        <div class="shop-states" role="group" aria-label="Filter orders by status">
            <button class="shop-quiet-button" type="button" data-order-status-filter="" aria-pressed="true">All</button>
            <button class="shop-quiet-button" type="button" data-order-status-filter="pending" aria-pressed="false">Pending</button>
            <button class="shop-quiet-button" type="button" data-order-status-filter="paid" aria-pressed="false">Paid</button>
            <button class="shop-quiet-button" type="button" data-order-status-filter="shipped" aria-pressed="false">Shipped</button>
            <button class="shop-quiet-button" type="button" data-order-status-filter="delivered" aria-pressed="false">Delivered</button>
            <button class="shop-quiet-button" type="button" data-order-status-filter="cancelled" aria-pressed="false">Cancelled</button>
        </div>
    </section>

    <div class="profile-api-state" role="status" aria-live="polite" data-orders-loading>Loading orders…</div>
    <div class="profile-api-state profile-api-error" role="alert" data-orders-error hidden>
        <span data-orders-error-text></span>
        <button type="button" data-orders-retry>Retry</button>
        <a class="profile-login-link" data-orders-login href="{{ url('/login') }}" hidden>Sign in</a>
    </div>

    <section class="shop-panel shop-mt-16" aria-label="Order history" data-orders-results hidden>
        <div class="shop-table-wrap" data-orders-table-wrap>
            <table class="shop-table">
                <thead><tr><th scope="col">Order</th><th scope="col">Placed</th><th scope="col">Items</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Details</span></th></tr></thead>
                <tbody data-order-rows></tbody>
            </table>
        </div>
        <p class="shop-muted" data-orders-no-results hidden>No orders match those filters. Try a different search or status.</p>
        <nav class="shop-pagination" aria-label="Order pages" data-orders-pagination hidden>
            <button type="button" aria-label="Previous page" data-orders-previous disabled>‹</button>
            <span aria-current="page" data-orders-page>1</span>
            <button type="button" aria-label="Next page" data-orders-next disabled>›</button>
        </nav>
    </section>

    <section class="shop-empty" data-orders-empty hidden>
        <span class="shop-empty-icon" aria-hidden="true">▤</span>
        <h2>No orders yet</h2>
        <p>Your orders will appear here after checkout.</p>
        <a class="button button--orange" href="{{ route('shop.search') }}">Browse parts <span aria-hidden="true">↗</span></a>
    </section>
</section>
@endsection

@push('styles')
    <link href="{{ asset('css/profile.css') }}" rel="stylesheet">
@endpush

@push('scripts')
    <script src="{{ asset('js/shop-orders.js') }}?v=2" defer></script>
@endpush
