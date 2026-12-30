@props(['type' => 'info', 'title' => null])
<div class="shop-alert shop-alert--{{ $type }}" role="{{ $type === 'error' ? 'alert' : 'status' }}"><span aria-hidden="true">{{ ['success'=>'✓','warning'=>'!','error'=>'×','info'=>'i'][$type] ?? 'i' }}</span><div class="shop-alert-content">@if($title)<strong>{{ $title }}</strong>@endif<p>{{ $slot }}</p></div></div>
