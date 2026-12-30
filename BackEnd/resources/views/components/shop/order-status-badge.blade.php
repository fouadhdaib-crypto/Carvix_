@props(['status' => 'Pending'])
@php $key = strtolower(str_replace(' ', '-', $status)); $icons = ['pending'=>'◷','preparing'=>'⚙','shipped'=>'↗','delivered'=>'✓','cancelled'=>'×','paid'=>'✓','failed'=>'!']; @endphp
<span class="order-badge order-badge--{{ $key }}"><span aria-hidden="true">{{ $icons[$key] ?? '•' }}</span>{{ $status }}</span>
