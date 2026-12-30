@extends('layouts.shop')
@section('title','Customer pages review')
@section('content')
{{-- SAMPLE DATA: page index is a local review menu linking to every static customer page. --}}
@php $groups=[
 'Shop & auth'=>[['Shop home','shop.home'],['Search / category results','shop.search'],['Sign in','login'],['Create account','register'],['Forgot password','shop.auth.forgot'],['Reset password','shop.auth.reset'],['Verify email notice','shop.auth.verify']],
 'Garage & products'=>[['My vehicles','shop.garage'],['Add vehicle','shop.garage.create'],['Product detail','shop.product',['ceramic-brake-pads']],['Compare offers','shop.compare'],['Wishlist','shop.wishlist'],['Reviews','shop.reviews',['ceramic-brake-pads']],['Seller storefront','shop.seller',['al-quds-auto-parts']]],
 'Purchase & orders'=>[['Shopping cart','shop.cart'],['Checkout steps','shop.checkout'],['Order confirmation','shop.orders.confirmation'],['My orders','shop.orders'],['Order tracking','shop.orders.show',['CVX-2026-004182']]],
 'Account & extras'=>[['Profile','shop.profile'],['Settings','shop.settings'],['Saved addresses','shop.addresses'],['Add address','shop.addresses.create'],['Maintenance reminders','shop.reminders'],['Service history','shop.service-history'],['Notifications','shop.notifications'],['Help / FAQ','shop.help']],
 'Information & system'=>[['Terms','shop.legal.terms'],['Privacy','shop.legal.privacy'],['Returns','shop.legal.returns'],['Shipping','shop.legal.shipping'],['About CARVIX','shop.about'],['401','shop.errors.show',['401']],['403','shop.errors.show',['403']],['404','shop.errors.show',['404']],['419','shop.errors.show',['419']],['500','shop.errors.show',['500']]],
] @endphp
<x-shop.page-header eyebrow="LOCAL UI REVIEW" title="Customer pages" text="Every link opens a Blade-only prototype route. Forms and sample actions do not submit data."/><x-shop.alert type="info" title="Review note">The storefront uses static sample content and can be reviewed without an API. No customer data is saved.</x-shop.alert>@foreach($groups as $group=>$links)<section><div class="shop-section-title"><h2>{{ $group }}</h2></div><div class="shop-grid shop-grid-4">@foreach($links as $link)@php $label=$link[0]; $routeName=$link[1]; $params=$link[2] ?? []; @endphp<a class="shop-panel shop-page-link" href="{{ route($routeName,$params) }}"><span class="eyebrow eyebrow--orange">BLADE PREVIEW</span><strong>{{ $label }}</strong><span class="shop-link">Open page ↗</span></a>@endforeach</div></section>@endforeach
@endsection
