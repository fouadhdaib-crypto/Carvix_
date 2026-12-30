@extends('layouts.auth')

@section('title', 'Sign in')

@section('visual_kicker', 'Welcome back')

@section('visual_title')
    The right part.<br><span>Every time.</span>
@endsection



@section('visual_text', 'Manage your cars, track your orders, and find parts that fit, all in one place.')

@section('content')
    <p class="eyebrow">Account access</p>
    <h1 class="auth-title">Sign in to CARVIX</h1>
    <p class="auth-subtitle">Enter your email and password to continue.</p>

    <form data-auth-form
      data-endpoint="{{ url('/login') }}"
      data-redirect="{{ route('dashboard') }}">
        @csrf

        <div class="form-alert" data-form-alert role="alert" aria-live="polite">

        </div>

        <div class="field">
            <label class="field-label" for="email">Email</label>
            <div class="input-wrap">
                <svg
                    class="input-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-10 6L2 7" />
                </svg>
                <input
                    class="input"
                    id="email"
                    name="email"
                    type="email"
                    autocomplete="email"
                    placeholder="you@example.com"
                    required
                    autofocus
                >
            </div>
            <div class="field-error" data-error-for="email"></div>
        </div>

        <div class="field">
            <label class="field-label" for="password">Password</label>
            <div class="input-wrap">
                <svg
                    class="input-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                    class="input has-toggle"
                    id="password"
                    name="password"
                    type="password"
                    autocomplete="current-password"
                    placeholder="Enter your password"
                    required
                >
                <button
                    class="toggle-password"
                    type="button"
                    data-toggle-password="password"
                    aria-label="Show password"
                ></button>
            </div>
            <div class="field-error" data-error-for="password"></div>
        </div>

        <button class="btn-primary" type="submit">
            <span class="spinner" aria-hidden="true"></span>
            Sign in
        </button>
    </form>

    <p class="auth-switch">
        New to CARVIX? <a href="{{ url('/register') }}">Create an account</a>
    </p>
@endsection

@push('scripts')
    <script src="{{ asset('js/auth.js') }}" defer></script>
@endpush
