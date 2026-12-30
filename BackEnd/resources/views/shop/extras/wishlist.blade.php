@extends('layouts.shop')
@section('title','Wishlist')
@section('content')
{{-- SAMPLE DATA: saved parts displayed as local demo data. --}}
@php $products=[['slug'=>'ceramic-brake-pads','name'=>'Ceramic Front Brake Pad Set','brand'=>'Brembo','sku'=>'BRM-PAD-8421','price'=>68.50,'rating'=>4.8,'reviews'=>126,'fit'=>'confirmed'],['slug'=>'oil-filter-kit','name'=>'Oil Filter Service Kit','brand'=>'MAHLE','sku'=>'OC-384-KIT','price'=>31.25,'rating'=>4.9,'reviews'=>57,'fit'=>'unverified']]; @endphp
<x-shop.breadcrumb :items="['Wishlist'=>null]"/><x-shop.page-header eyebrow="SAVED FOR LATER" title="Your wishlist" text="Keep an eye on parts you may want to compare or buy later."/><div class="shop-grid shop-grid-3">@foreach($products as $product)<x-shop.product-card :product="$product"/>@endforeach</div><x-shop.empty-state icon="♡" title="Your wishlist is empty" text="Save a part from the catalog to keep it here." action="Browse parts" :href="route('shop.search')"/>
@endsection
