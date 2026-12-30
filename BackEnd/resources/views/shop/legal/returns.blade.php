@extends('layouts.shop')
@section('title','Returns and refunds')
@section('content')
{{-- SAMPLE POLICY COPY: replace with final seller and marketplace return rules. --}}
@php $sections=[['Eligibility','Return eligibility can depend on product condition, installation, category and seller policy. Check the listing and seller terms before purchase.'],['Requesting a return','Open the order detail and contact the seller or support. Provide the order number and a clear explanation of the issue.'],['Refund timing','Refund eligibility and timing depend on inspection and payment method. Status examples in this interface are not connected to payment processing.'],['Fitment questions','Contact the seller before installation if a fitment detail is unclear. Retain packaging and product labels when possible.']]; @endphp
<x-shop.breadcrumb :items="['Returns and refunds'=>null]"/><x-shop.page-header eyebrow="AFTER YOUR PURCHASE" title="Returns and refunds" text="Sample policy copy for layout review."/><article class="shop-panel shop-legal-copy"><x-shop.alert type="warning">Replace these sample statements with CARVIX’s actual return policy and seller obligations.</x-shop.alert>@foreach($sections as $section)<h2>{{ $section[0] }}</h2><p>{{ $section[1] }}</p>@endforeach</article>
@endsection
