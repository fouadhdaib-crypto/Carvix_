<!doctype html>
<html lang="en" dir="ltr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#0A1733">
    <title>@yield('title', 'CARVIX Shop') | CARVIX</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Barlow+Condensed:wght@600;700;800&display=swap" rel="stylesheet">
    <link href="{{ asset('css/landing.css') }}" rel="stylesheet">
    <link href="{{ asset('css/landing-faq.css') }}" rel="stylesheet">
    <link href="{{ asset('css/shop.css') }}" rel="stylesheet">
    <link href="{{ asset('css/shop-api.css') }}" rel="stylesheet">
    @stack('styles')
</head>
<body class="shop-body">
    <a class="shop-skip" href="#shop-main">Skip to content</a>
    <div class="top-note"><span class="top-note__spark">✦</span> Parts that fit. Sellers you can trust. Welcome to CARVIX.</div>
    {{-- SAMPLE DATA: selected vehicle and cart count are static header preview values. --}}
    <header class="site-header shop-header">
        <div class="header-main wrap">
            <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" data-shop-menu><span></span><span></span><span></span></button>
            <a class="brand" href="{{ route('shop.home') }}" aria-label="CARVIX shop home"><img src="{{ asset('images/carvix-logo.svg') }}" alt="CARVIX"></a>
            <form class="quick-search shop-search" role="search" action="{{ route('shop.search') }}" method="GET">
                <label class="sr-only" for="shop-search">Search parts, brands or part number</label>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>
                <input id="shop-search" type="search" name="q" placeholder="Search parts, brands or OE number">
                <button type="submit">Search <span aria-hidden="true">↗</span></button>
            </form>
            <div class="shop-header-actions">
                <details class="shop-popover"><summary aria-label="Choose your vehicle">🚘 <span>My garage</span></summary><div class="shop-popover-panel"><strong>2019 Toyota Camry</strong><p>Hybrid LE · 2.5L</p><a href="{{ route('shop.garage') }}">Switch vehicle</a></div></details>
                <a class="shop-icon-link" href="{{ route('shop.cart') }}" aria-label="Shopping cart" data-cart-link data-cart-endpoint="{{ url('/api/customer/cart') }}">Cart <span class="shop-count" data-cart-count>0</span></a>
                <details class="shop-popover shop-account"><summary>Account <span aria-hidden="true">⌄</span></summary><div class="shop-popover-panel"><a href="{{ route('shop.profile') }}">Profile</a><a href="{{ route('shop.orders') }}">My orders</a><a href="{{ route('shop.settings') }}">Settings</a>@auth<form action="{{ route('logout') }}" method="POST" data-shop-logout data-redirect="{{ route('shop.home') }}">@csrf<button type="submit">Sign out</button></form>@else<a href="{{ route('login') }}">Sign in</a>@endauth</div></details>
            </div>
        </div>
        <div class="nav-row"><div class="wrap nav-row__inner"><nav class="main-nav shop-nav" data-shop-nav aria-label="Shop navigation"><a href="{{ route('shop.search') }}">Shop parts</a><a href="{{ route('shop.garage') }}">My garage</a><a href="{{ route('shop.orders') }}">Orders</a><a href="{{ route('shop.help') }}">Help</a></nav><a class="help-link" href="{{ route('shop.help') }}"><span class="help-dot"></span> Need help? <strong>Contact support →</strong></a></div></div>
    </header>
    <main id="shop-main" class="shop-main wrap">@yield('content')</main>
    <footer class="site-footer shop-footer"><div class="wrap footer-main"><div class="footer-brand"><a href="{{ route('shop.home') }}"><img src="{{ asset('images/carvix-logo-wheel-light.svg') }}" alt="CARVIX"></a><p>The right part, for the road ahead.</p><span class="footer-location"><i></i> Parts shopping, with more confidence</span></div><div class="footer-col"><strong>Shop</strong><a href="{{ route('shop.search') }}">Browse parts</a><a href="{{ route('shop.garage') }}">My garage</a><a href="{{ route('shop.wishlist') }}">Wishlist</a></div><div class="footer-col"><strong>Account</strong><a href="{{ route('shop.orders') }}">My orders</a><a href="{{ route('shop.profile') }}">Profile</a><a href="{{ route('shop.addresses') }}">Addresses</a></div><div class="footer-col"><strong>Information</strong><a href="{{ route('shop.legal.shipping') }}">Shipping</a><a href="{{ route('shop.legal.returns') }}">Returns</a><a href="{{ route('shop.legal.privacy') }}">Privacy</a></div></div><div class="wrap footer-bottom"><span>© {{ date('Y') }} CARVIX. Sample customer storefront.</span><a href="{{ route('shop.legal.terms') }}">Terms</a><a href="{{ route('shop.help') }}">Help center</a></div></footer>
    <div class="shop-toast" role="status" aria-live="polite" data-shop-toast hidden></div>
    <script src="{{ asset('js/shop-product-images.js') }}?v=2" defer></script>
    <script src="{{ asset('js/shop.js') }}" defer></script>
    @stack('scripts')
</body>
</html>
