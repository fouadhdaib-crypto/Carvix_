@props(['rating' => 4.8, 'count' => 0])
<span class="shop-rating" aria-label="Rated {{ $rating }} out of 5 from {{ $count }} reviews"><span aria-hidden="true">★★★★★</span> <strong>{{ number_format((float) $rating, 1) }}</strong> <small>({{ $count }})</small></span>
