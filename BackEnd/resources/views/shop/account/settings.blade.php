@extends('layouts.shop')
@section('title', 'Settings')
@section('content')
<x-shop.breadcrumb :items="['Account' => null, 'Settings' => null]" />
<x-shop.page-header eyebrow="PREFERENCES" title="Settings" text="Control account security and display preferences." />

<div class="shop-grid shop-grid-2 shop-settings-grid">
    <section class="shop-panel" aria-labelledby="settings-security-title">
        <h2 id="settings-security-title">Password and security</h2>
        <x-shop.alert type="success">Password updated successfully. Static sample state.</x-shop.alert>

        <form action="#" method="POST">
            @csrf
            <div class="shop-form-grid">
                <label class="shop-field shop-field--full">Current password
                    <input type="password" autocomplete="current-password">
                </label>
                <label class="shop-field">New password
                    <input type="password" autocomplete="new-password">
                    <small class="shop-field-error-note">Sample error: use at least 8 characters.</small>
                </label>
                <label class="shop-field">Confirm password
                    <input type="password" autocomplete="new-password">
                </label>
            </div>
            <div class="shop-form-actions">
                <button type="submit" class="button button--orange" data-demo-submit>Update password</button>
            </div>
        </form>
    </section>

    <section class="shop-panel shop-settings-language" aria-labelledby="settings-language-title">
        <span class="eyebrow eyebrow--orange">DISPLAY</span>
        <h2 id="settings-language-title">Language</h2>
        <p>Choose the interface language. This is a visual preference only.</p>
        <div class="shop-language-row" role="group" aria-label="Choose language">
            <button type="button" aria-pressed="true" data-language>English · LTR</button>
            <button type="button" aria-pressed="false" data-language>العربية · RTL</button>
        </div>
    </section>
</div>
@endsection
