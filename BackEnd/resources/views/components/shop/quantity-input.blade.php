@props(['value' => 1, 'label' => 'Quantity'])
<div class="shop-quantity" data-quantity><span class="sr-only">{{ $label }}</span><button type="button" aria-label="Decrease quantity" data-qty-minus>−</button><input type="number" min="1" max="99" value="{{ $value }}" aria-label="{{ $label }}" data-qty-value><button type="button" aria-label="Increase quantity" data-qty-plus>+</button></div>
