@props(['items' => []])
<nav class="shop-breadcrumb" aria-label="Breadcrumb"><a href="{{ route('shop.home') }}">Home</a>@foreach($items as $label => $url)<span aria-hidden="true">/</span>@if($url)<a href="{{ $url }}">{{ $label }}</a>@else<span aria-current="page">{{ $label }}</span>@endif @endforeach</nav>
