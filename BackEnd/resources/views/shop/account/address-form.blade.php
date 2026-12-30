@extends('layouts.shop')
@section('title', request()->has('edit') ? 'Edit address' : 'Add address')
@section('content')
<x-shop.breadcrumb :items="['Saved addresses'=>route('shop.addresses'),'Add address'=>null]" />
<x-shop.page-header eyebrow="DELIVERY DETAILS" :title="request()->has('edit') ? 'Edit address' : 'Add a saved address'" text="Save delivery details for checkout." />
<form action="{{ url('/api/addresses') }}" method="POST" class="shop-panel" data-save-address
    data-return-url="{{ request('from') === 'checkout' ? route('shop.checkout') : route('shop.addresses') }}">
    @csrf
    <div class="shop-alert shop-alert--error" role="alert" data-address-error hidden></div>
    <div class="shop-form-grid">
        <label class="shop-field">Label<input name="label" value="Home" required maxlength="50"></label>
        <label class="shop-field">Recipient name<input name="name" autocomplete="name" required maxlength="150"></label>
        <label class="shop-field">Phone<input name="phone" type="tel" autocomplete="tel" required maxlength="30"></label>
        <label class="shop-field">City<input name="city" value="Amman" autocomplete="address-level2" required></label>
        <label class="shop-field shop-field--full">Street address<input name="address" placeholder="Street, building, floor, apartment" autocomplete="street-address" required></label>
        <label class="shop-field">Area / district<input name="district" placeholder="e.g. Abdoun"></label>
        <label class="shop-field shop-field--full">Delivery notes<textarea name="notes" placeholder="Optional directions"></textarea></label>
        <label class="shop-check shop-field--full"><input type="checkbox" name="is_default"> Make this my default address</label>
    </div>
    <div class="shop-form-actions">
        <button type="submit" class="button button--orange">Save address</button>
        <a href="{{ request('from') === 'checkout' ? route('shop.checkout') : route('shop.addresses') }}" class="shop-quiet-button">Cancel</a>
    </div>
</form>
@endsection
@push('scripts')
<script src="{{ asset('js/shop-address-create.js') }}" defer></script>
@endpush
