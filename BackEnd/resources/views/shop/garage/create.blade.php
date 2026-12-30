@extends('layouts.shop')

@section('title', request()->query('edit') ? 'Edit vehicle' : 'Add a vehicle')

@section('content')
<section class="garage-form-page"
    data-customer-car-form
    data-cars-endpoint="{{ url('/api/customer/cars') }}"
    data-options-endpoint="{{ url('/api/customer/car-options') }}"
    data-car-edit-id="{{ request()->query('edit', '') }}">
    <x-shop.breadcrumb :items="['My garage' => route('shop.garage'), (request()->query('edit') ? 'Edit vehicle' : 'Add a vehicle') => null]" />
    <x-shop.page-header eyebrow="VEHICLE DETAILS" title="{{ request()->query('edit') ? 'Edit vehicle' : 'Add a vehicle' }}" text="Choose the matching catalog variant so your garage can check parts more accurately." />

    <div class="garage-form-state" role="status" aria-live="polite" data-car-form-loading>Loading vehicle catalog…</div>
    <div class="garage-form-state garage-form-state--error" role="alert" data-car-form-error hidden>
        <span data-car-form-error-text></span>
        <button type="button" class="shop-quiet-button" data-car-form-retry>Retry</button>
        <a class="button button--orange" href="{{ url('/login') }}" data-car-form-login hidden>Sign in</a>
    </div>

    <div class="garage-create-layout" data-car-form-content hidden>
        <form action="#" method="POST" class="shop-panel garage-create-form" data-car-form novalidate>
            @csrf
            <div class="garage-form-heading">
                <span class="eyebrow eyebrow--orange">YOUR VEHICLE</span>
                <h2 data-car-form-title>Vehicle details</h2>
                <p>Use the vehicle's year and the closest engine / trim variant shown in the catalog.</p>
            </div>

            <div class="garage-form-message" role="alert" data-car-form-message hidden></div>
            <div class="shop-form-grid garage-fields">
                <label class="shop-field" for="garage-brand">Manufacturer
                    <select id="garage-brand" required data-car-brand><option value="">Choose manufacturer</option></select>
                    <small class="garage-field-error" data-car-error="brand_id"></small>
                </label>
                <label class="shop-field" for="garage-model">Model
                    <select id="garage-model" required data-car-model disabled><option value="">Choose model</option></select>
                    <small class="garage-field-error" data-car-error="model_id"></small>
                </label>
                <label class="shop-field" for="garage-year">Year
                    <select id="garage-year" required data-car-year disabled><option value="">Choose year</option></select>
                    <small class="garage-field-error" data-car-error="year"></small>
                </label>
                <label class="shop-field" for="garage-variant">Engine / trim
                    <select id="garage-variant" required data-car-variant disabled><option value="">Choose engine / trim</option></select>
                    <small class="garage-field-error" data-car-error="variant_id"></small>
                </label>
                <label class="shop-field shop-field--full" for="garage-mileage">Mileage <span class="garage-optional">Optional</span>
                    <input id="garage-mileage" type="number" min="0" max="2000000" inputmode="numeric" placeholder="e.g. 62,000" data-car-mileage>
                    <small class="garage-field-error" data-car-error="mileage"></small>
                </label>
                <label class="shop-check shop-field--full garage-active-choice" data-car-active-choice>
                    <input type="checkbox" checked data-car-active>
                    Set as my active vehicle
                </label>
                <p class="shop-field--full garage-active-note" data-car-active-note hidden>New vehicles become active automatically. You can switch the active vehicle from your garage.</p>
            </div>

            <div class="shop-form-actions garage-form-actions">
                <button class="button button--orange" type="submit" data-car-save disabled>Save vehicle</button>
                <a href="{{ route('shop.garage') }}" class="shop-quiet-button">Cancel</a>
                <span class="garage-form-feedback" role="status" aria-live="polite" data-car-form-feedback></span>
            </div>
        </form>

        <aside class="shop-panel garage-explainer">
            <span class="eyebrow eyebrow--orange">WHY ADD THIS?</span>
            <h2>Parts that match your car</h2>
            <p>The make, model, year and catalog variant help compare a listing with your vehicle.</p>
            <div class="garage-explainer-note"><x-shop.compat-badge state="possible" /><p>Possible fit means the details need a closer check. The badge is guidance, not a guarantee.</p></div>
            <p class="garage-small-note">Only vehicle options already in the Carvix catalog can be saved. If yours is missing, contact support.</p>
        </aside>
    </div>
</section>
@endsection

@push('styles')
    <link href="{{ asset('css/garage.css') }}" rel="stylesheet">
@endpush

@push('scripts')
    <script src="{{ asset('js/customer-garage-form.js') }}" defer></script>
@endpush
