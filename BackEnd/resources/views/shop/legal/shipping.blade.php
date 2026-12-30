@extends('layouts.shop')
@section('title','Shipping information')
@section('content')
{{-- SAMPLE POLICY COPY: replace areas, carriers, costs and delivery times with actual shipping rules. --}}
@php $sections=[['Delivery estimates','Delivery windows shown in this sample storefront are illustrative. Final estimates should be calculated from seller location, destination and carrier service.'],['Tracking','When a seller dispatches an order, production order details should show the carrier and tracking number. The timeline here is demonstration content only.'],['Delivery address','Check the saved delivery address at checkout. Address changes after dispatch may not be possible.'],['Delays or missing parcels','Contact the seller or CARVIX support if the tracking status does not update or a parcel does not arrive within the estimate.']]; @endphp
<x-shop.breadcrumb :items="['Shipping information'=>null]"/><x-shop.page-header eyebrow="DELIVERY DETAILS" title="Shipping information" text="Sample policy copy for layout review."/><article class="shop-panel shop-legal-copy"><x-shop.alert type="warning">Sample delivery estimates are not live shipping promises. Replace before launch.</x-shop.alert>@foreach($sections as $section)<h2>{{ $section[0] }}</h2><p>{{ $section[1] }}</p>@endforeach</article>
@endsection
