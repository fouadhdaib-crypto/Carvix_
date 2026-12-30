@props(['icon' => '⌕', 'title', 'text', 'action' => null, 'href' => null])
<section class="shop-empty"><span class="shop-empty-icon" aria-hidden="true">{{ $icon }}</span><h2>{{ $title }}</h2><p>{{ $text }}</p>@if($action && $href)<a class="button button--orange" href="{{ $href }}">{{ $action }} <span aria-hidden="true">↗</span></a>@endif</section>
