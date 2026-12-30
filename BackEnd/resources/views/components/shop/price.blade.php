@props(['amount', 'currency' => 'JOD', 'old' => null])
<span class="shop-price"><strong>{{ number_format((float) $amount, 2) }}</strong> <small>{{ $currency }}</small>@if($old)<del>{{ number_format((float) $old, 2) }} {{ $currency }}</del>@endif</span>
