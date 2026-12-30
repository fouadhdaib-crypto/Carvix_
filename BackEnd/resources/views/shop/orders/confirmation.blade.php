@extends('layouts.shop')
@section('title', 'Order confirmation')
@section('content')
<div class="shop-auth-wrap shop-auth-wide">
    <section class="shop-panel shop-confirm-panel" data-payment-confirmation data-payment-url="{{ url('/api/customer/payments') }}">
        <span class="eyebrow eyebrow--orange">ORDER CONFIRMATION</span>
        <h1 class="shop-confirm-title">Payment confirmation</h1>
        <p role="status" data-confirmation-message>Loading payment details…</p>
        <div class="shop-form-actions shop-actions-center">
            <a class="button button--orange" href="{{ route('shop.orders') }}">My orders</a>
            <a class="shop-quiet-button" href="{{ route('shop.home') }}">Continue shopping</a>
        </div>
    </section>
</div>
@endsection
@push('scripts')
<script src="{{ asset('js/shop-payment-confirmation.js') }}?v=2" defer></script>
@endpush
