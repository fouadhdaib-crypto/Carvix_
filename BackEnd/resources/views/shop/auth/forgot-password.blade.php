@extends('layouts.shop')
@section('title','Reset password')
@section('content')
{{-- SAMPLE DATA: static success and validation states for password reset email. --}}
<div class="shop-auth-wrap"><a class="shop-auth-brand" href="{{ route('shop.home') }}"><img src="{{ asset('images/carvix-logo.svg') }}" alt="CARVIX home"></a><section class="shop-panel"><span class="eyebrow eyebrow--orange">ACCOUNT RECOVERY</span><h1>Forgot password?</h1><p>Enter your email and we’ll show a sample confirmation state.</p><x-shop.alert type="success" title="Check your inbox">If an account exists for driver@example.com, a reset link has been sent.</x-shop.alert><form action="#" method="POST">@csrf<label class="shop-field">Email address<input type="email" name="email" value="driver@example.com" autocomplete="email" required><small class="shop-field-error-note">Sample error: enter a valid email.</small></label><div class="shop-form-actions"><button type="submit" class="button button--orange">Send reset link</button><a class="shop-link" href="{{ route('login') }}">Back to sign in</a></div></form></section></div>
@endsection
