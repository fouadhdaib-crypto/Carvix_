@extends('layouts.shop')

@section('title', 'My garage')

@section('content')
<section class="garage-page"
    data-customer-garage
    data-cars-endpoint="{{ url('/api/customer/cars') }}"
    data-active-url="{{ url('/api/customer/cars/__CAR__/active') }}"
    data-delete-url="{{ url('/api/customer/cars/__CAR__') }}"
    data-edit-url="{{ route('shop.garage.create', ['edit' => '__CAR__']) }}">
    <x-shop.breadcrumb :items="['My garage' => null]" />
    <x-shop.page-header eyebrow="YOUR VEHICLES" title="My garage" text="Save your vehicles to make checking part compatibility quicker." action="Add a vehicle" :href="route('shop.garage.create')" />

    <x-shop.alert type="info" title="Fitment states are guidance">You can buy a part in every state. Only Confirmed fit means the listing’s vehicle data matches your selected variant.</x-shop.alert>

    <div class="garage-state" role="status" aria-live="polite" data-garage-loading>Loading your vehicles…</div>
    <div class="garage-state garage-state--error" role="alert" data-garage-error hidden>
        <span data-garage-error-text></span>
        <button type="button" class="shop-quiet-button" data-garage-retry>Retry</button>
        <a class="button button--orange" href="{{ url('/login') }}" data-garage-login hidden>Sign in</a>
    </div>

    <div class="shop-grid shop-grid-2 garage-grid" data-garage-list hidden></div>

    <section class="shop-panel garage-empty" data-garage-empty hidden>
        <span class="shop-icon-large" aria-hidden="true">🚘</span>
        <h2>Your garage is empty</h2>
        <p>Add a car to see your saved vehicles here and make fitment checks easier.</p>
        <a class="button button--orange" href="{{ route('shop.garage.create') }}">Add your first vehicle <span aria-hidden="true">↗</span></a>
    </section>
</section>
@endsection

@push('styles')
    <link href="{{ asset('css/garage.css') }}" rel="stylesheet">
@endpush

@push('scripts')
    <script src="{{ asset('js/customer-garage.js') }}" defer></script>
@endpush
