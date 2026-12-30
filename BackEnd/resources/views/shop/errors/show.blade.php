@extends('layouts.shop')
@section('title','Error '.$code)
@section('content')
{{-- SAMPLE DATA: static error messages for design review; normal HTTP error handling is not changed. --}}
@php $errors=['401'=>['Sign in required','Sign in to view this part of your CARVIX account.'],'403'=>['You do not have access','This page is not available to the current account.'],'404'=>['Page not found','The page may have moved or the link may be incorrect.'],'419'=>['Page expired','Refresh the page and try again.'],'500'=>['Something went wrong','The CARVIX team may need to look into this issue.']]; [$heading,$message]=$errors[$code] ?? $errors['404']; @endphp
<div class="shop-auth-wrap shop-error-page"><section class="shop-panel shop-text-center"><span class="eyebrow eyebrow--orange">ERROR {{ $code }}</span><h1>{{ $heading }}</h1><p>{{ $message }}</p><div class="shop-form-actions shop-actions-center"><a class="button button--orange" href="{{ route('shop.home') }}">Back to shop</a><a class="shop-quiet-button" href="{{ route('shop.help') }}">Get help</a></div></section></div>
@endsection
