@extends('layouts.shop')
@section('title', 'Checkout')
@section('content')
<x-shop.breadcrumb :items="['Cart'=>route('shop.cart'),'Checkout'=>null]" />
<x-shop.page-header eyebrow="CHECKOUT" title="Checkout" text="Choose your delivery details and review your order before paying." />

<section class="checkout-page" data-checkout
    data-state-url="{{ route('shop.checkout.state') }}" data-advance-url="{{ route('shop.checkout.advance') }}"
    data-pay-url="{{ route('shop.checkout.pay') }}" data-address-url="{{ url('/api/addresses') }}"
    data-address-form="{{ route('shop.addresses.create') }}" data-login-url="{{ route('login') }}"
    data-confirmation-url="{{ route('shop.orders.confirmation') }}">
    <p role="status" data-checkout-loading>Loading checkout…</p>
    <div class="checkout-alert" role="alert" data-checkout-load-error hidden>
        <span aria-hidden="true">!</span><p data-load-error-text></p>
        <button type="button" data-checkout-retry>Try again</button>
        <a href="{{ route('login') }}" data-checkout-login hidden>Sign in</a>
        <a href="{{ route('shop.cart') }}">Return to cart</a>
    </div>
    <div data-checkout-content hidden>
        <ol class="checkout-steps" aria-label="Checkout progress">
            @foreach(['address'=>'Address','delivery'=>'Delivery','review'=>'Review','payment'=>'Payment'] as $key => $label)
                <li><button type="button" data-step-target="{{ $key }}"><span class="checkout-step-number">{{ $loop->iteration }}</span><span>{{ $label }}</span></button></li>
            @endforeach
        </ol>
        <div class="checkout-grid">
            <section class="checkout-card checkout-main" aria-label="Checkout details">
                <div data-checkout-panel="address">
                    <h2>Delivery address</h2>
                    <p class="checkout-subtitle">Select where your order should be delivered.</p>
                    <fieldset class="checkout-fieldset">
                        <legend class="sr-only">Saved delivery addresses</legend>
                        <div class="checkout-addresses" data-checkout-addresses></div>
                    </fieldset>
                    <div class="checkout-empty" data-address-empty hidden>
                        <strong>No saved addresses yet</strong>
                        <p>Add a delivery address to continue.</p>
                    </div>
                    <a class="checkout-outline" href="{{ route('shop.addresses.create', ['from'=>'checkout']) }}">+ Add another address</a>
                </div>
                <div data-checkout-panel="delivery" hidden>
                    <h2>Delivery method</h2>
                    <p class="checkout-subtitle">Choose how your order will be delivered.</p>
                    <fieldset class="checkout-fieldset">
                        <legend class="sr-only">Delivery method</legend>
                        <label class="checkout-choice">
                            <input type="radio" name="checkout_delivery" value="standard" checked>
                            <span><strong>Standard delivery</strong><small>Free delivery</small></span>
                        </label>
                    </fieldset>
                </div>
                <div data-checkout-panel="review" hidden>
                    <h2>Review your order</h2>
                    <p class="checkout-subtitle">Check your address, delivery and items before continuing.</p>
                    <div data-checkout-review></div>
                </div>
                <div data-checkout-panel="payment" hidden>
                    <h2>Payment</h2>
                    <p class="checkout-subtitle">Confirm your order to complete the test payment. No real money will be charged.</p>
                    <div class="checkout-choice"><span><strong>Test payment</strong><small>No card details required</small></span></div>
                </div>
                <div class="checkout-alert" role="alert" data-checkout-error hidden>
                    <span aria-hidden="true">!</span><p data-checkout-error-text></p>
                    <button type="button" data-dismiss-error aria-label="Dismiss error">×</button>
                </div>
                <div class="checkout-actions">
                    <button type="button" class="checkout-outline" data-checkout-back>Back</button>
                    <button type="button" class="button button--orange" data-checkout-continue>Continue</button>
                </div>
                <div class="checkout-return"><a href="{{ route('shop.cart') }}">← Return to cart</a></div>
            </section>
            <aside class="checkout-card checkout-summary" aria-labelledby="checkout-summary-title">
                <h2 id="checkout-summary-title">Order summary</h2>
                <div data-checkout-summary></div>
            </aside>
        </div>
    </div>
    <dialog class="checkout-dialog" data-delete-address-dialog aria-labelledby="delete-address-title">
        <h2 id="delete-address-title">Delete address?</h2>
        <p>This removes the saved address from your account.</p>
        <div class="checkout-actions">
            <button type="button" class="checkout-outline" data-cancel-delete>Cancel</button>
            <button type="button" class="button button--orange" data-confirm-delete>Delete address</button>
        </div>
    </dialog>
</section>
@endsection
@push('styles')
<link rel="stylesheet" href="{{ asset('css/shop-checkout.css') }}">
@endpush
@push('scripts')
<script src="{{ asset('js/shop-checkout.js') }}?v=3" defer></script>
@endpush
