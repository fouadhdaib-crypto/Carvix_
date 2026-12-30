@extends('layouts.shop')

@section('title', 'Profile')

@push('styles')
    <link href="{{ asset('css/profile.css') }}" rel="stylesheet">
@endpush

@section('content')
<section data-profile-page data-profile-endpoint="{{ url('/api/profile') }}" data-profile-image-endpoint="{{ url('/api/profile/image') }}">
    <x-shop.breadcrumb :items="['Account' => null, 'Profile' => null]" />
    <x-shop.page-header eyebrow="YOUR ACCOUNT" title="Personal details" text="Update the contact information used for your Carvix account." />

    <div class="profile-api-state" role="status" data-profile-loading>Loading your profile…</div>
    <div class="profile-api-state profile-api-error" role="alert" data-profile-load-error hidden>
        <span data-profile-load-error-text></span>
        <button type="button" data-profile-retry>Retry</button>
        <a class="profile-login-link" data-profile-login href="{{ url('/login') }}" hidden>Sign in</a>
    </div>

    <div class="profile-api-content" data-profile-content hidden>
        <div class="shop-two-col shop-profile-layout">
            <section class="shop-panel shop-profile-form">
                <div class="shop-profile-heading">
                    <span class="eyebrow eyebrow--orange">PROFILE DETAILS</span>
                    <h2>Contact information</h2>
                    <p>Keep your account details current for orders and delivery updates.</p>
                </div>

                <div class="profile-photo-row">
                    <div class="profile-photo-avatar" aria-label="Profile photo" data-profile-avatar-wrap>
                        <img data-profile-image alt="Your profile image" hidden>
                        <span data-profile-avatar-initial aria-hidden="true">?</span>
                    </div>
                    <div class="profile-photo-controls">
                        <label class="shop-field" for="shop-profile-image">Profile image
                            <input id="shop-profile-image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-profile-image-input aria-describedby="shop-profile-image-help shop-profile-image-error">
                        </label>
                        <small class="profile-photo-help" id="shop-profile-image-help">JPG, PNG, WEBP, or AVIF · maximum 4 MB. Save your profile to apply the selected image.</small>
                        <span class="profile-api-field-error" id="shop-profile-image-error" data-profile-image-error role="alert"></span>
                    </div>
                </div>

                <form action="#" method="POST" class="shop-form-gap" data-profile-form>
                    @csrf
                    <div class="shop-form-grid">
                        <label class="shop-field">Full name
                            <input class="profile-api-field" name="name" data-profile-field autocomplete="name" required minlength="2" maxlength="255" aria-describedby="shop-profile-name-error">
                            <small class="profile-api-field-error" id="shop-profile-name-error" data-profile-field-error="name"></small>
                        </label>
                        <label class="shop-field">Email address
                            <input class="profile-api-field" name="email" type="email" data-profile-field autocomplete="email" required maxlength="255" aria-describedby="shop-profile-email-error">
                            <small class="profile-api-field-error" id="shop-profile-email-error" data-profile-field-error="email"></small>
                        </label>
                        <label class="shop-field">Phone number
                            <input class="profile-api-field" name="phone" type="tel" data-profile-field autocomplete="tel" maxlength="30" aria-describedby="shop-profile-phone-error">
                            <small class="profile-api-field-error" id="shop-profile-phone-error" data-profile-field-error="phone"></small>
                        </label>
                        <label class="shop-field">Account type
                            <input value="" data-profile-role readonly aria-label="Account type">
                        </label>
                    </div>
                    <div class="shop-form-actions">
                        <button class="button button--orange profile-api-submit" type="submit" data-profile-save disabled>Save changes</button>
                        <span class="profile-api-feedback" data-profile-feedback role="status" aria-live="polite"></span>
                    </div>
                </form>
            </section>

            <aside class="shop-panel shop-profile-shortcuts">
                <span class="eyebrow eyebrow--orange">ACCOUNT</span>
                <h2>Quick links</h2>
                <p>Jump to the details you need.</p>
                <nav aria-label="Account shortcuts">
                    <a class="shop-shortcut-link" href="{{ route('shop.orders') }}"><span><strong>My orders</strong><small>Track purchases and delivery</small></span><b aria-hidden="true">→</b></a>
                    <a class="shop-shortcut-link" href="{{ route('shop.addresses') }}"><span><strong>Saved addresses</strong><small>Manage delivery destinations</small></span><b aria-hidden="true">→</b></a>
                    <a class="shop-shortcut-link" href="{{ route('shop.settings') }}"><span><strong>Security and preferences</strong><small>Update password and language</small></span><b aria-hidden="true">→</b></a>
                </nav>
            </aside>
        </div>
    </div>
</section>
@endsection

@push('scripts')
    <script src="{{ asset('js/profile.js') }}" defer></script>
@endpush
