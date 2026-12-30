@extends('layouts.shop')
@section('title','Verify email')
@section('content')
{{-- SAMPLE DATA: static verification notice and resend feedback preview. --}}
<div class="shop-auth-wrap"><a class="shop-auth-brand" href="{{ route('shop.home') }}"><img src="{{ asset('images/carvix-logo.svg') }}" alt="CARVIX home"></a><section class="shop-panel shop-text-center"><span class="shop-vehicle-icon shop-center">✉</span><span class="eyebrow eyebrow--orange shop-my-14">ONE QUICK STEP</span><h1>Verify your email</h1><p>We sent a verification link to <strong>driver@example.com</strong>. Verify your address to keep account updates secure.</p><x-shop.alert type="success">A new verification link was sent. Sample success state.</x-shop.alert><form action="#" method="POST">@csrf<button type="submit" class="button button--orange">Resend verification email</button></form><p class="shop-auth-footer"><a href="{{ route('shop.home') }}" class="shop-link">Continue browsing</a></p></section></div>
@endsection
