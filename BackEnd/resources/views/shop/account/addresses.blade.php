@extends('layouts.shop')
@section('title', 'Saved addresses')
@section('content')
<x-shop.breadcrumb :items="['Account'=>null,'Saved addresses'=>null]" />
<x-shop.page-header eyebrow="DELIVERY DETAILS" title="Saved addresses" text="Manage your delivery addresses."
    action="Add address" :href="route('shop.addresses.create')" />
<section data-address-list data-endpoint="{{ url('/api/addresses') }}" data-edit-url="{{ route('shop.addresses.create') }}">
    <p role="status" data-address-message>Loading addresses…</p>
    <div class="shop-grid shop-grid-2" data-address-cards></div>
</section>
@endsection
@push('scripts')
<script src="{{ asset('js/shop-address-list.js') }}" defer></script>
@endpush
