@extends('layouts.auth')

@section('title', 'Create account')

@section('visual_kicker', 'Join the marketplace')
@section('visual_title')
    Buy parts that fit.<br><span>Sell to drivers.</span>
@endsection
@section('visual_text', 'Save your cars to find compatible parts, or open a store and reach drivers looking for what you sell.')

@section('content')
    <p class="eyebrow">Get started</p>
    <h1 class="auth-title">Create your account</h1>
    <p class="auth-subtitle">Create an account to continue to CARVIX.</p>

    <form
        data-auth-form
        action="{{ route('register.submit') }}"
        method="POST"
        data-endpoint="{{ route('register.submit') }}"
        data-redirect="{{ route('home') }}"
    >
        @csrf
        <div class="form-alert" data-form-alert role="alert" aria-live="polite"></div>

        <div class="field">
            <label class="field-label" for="name">Full name</label>
            <div class="input-wrap">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
                <input class="input" id="name" name="name" type="text" autocomplete="name" placeholder="Your full name" maxlength="150" required autofocus>
            </div>
            <div class="field-error" data-error-for="name"></div>
        </div>

        <div class="field">
            <label class="field-label" for="email">Email</label>
            <div class="input-wrap">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>
                <input class="input" id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="255" required>
            </div>
            <div class="field-error" data-error-for="email"></div>
        </div>

        <div class="field">
            <label class="field-label" for="password">Password</label>
            <div class="input-wrap">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input class="input has-toggle" id="password" name="password" type="password" autocomplete="new-password" placeholder="At least 8 characters" minlength="8" required>
                <button class="toggle-password" type="button" data-toggle-password="password" aria-label="Show password"></button>
            </div>
            <div class="field-error" data-error-for="password"></div>
        </div>

        <div class="field">
            <label class="field-label" for="password_confirmation">Confirm password</label>
            <div class="input-wrap">
                <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><path d="m9 16 2 2 4-4"/></svg>
                <input class="input has-toggle" id="password_confirmation" name="password_confirmation" type="password" autocomplete="new-password" placeholder="Repeat your password" minlength="8" required>
                <button class="toggle-password" type="button" data-toggle-password="password_confirmation" aria-label="Show password"></button>
            </div>
            <div class="field-error" data-error-for="password_confirmation"></div>
        </div>

        <button class="btn-primary" type="submit">
            <span class="spinner" aria-hidden="true"></span>
            Create account
        </button>
    </form>

    <p class="auth-switch">
        Already have an account? <a href="{{ url('/login') }}">Sign in</a>
    </p>
@endsection
