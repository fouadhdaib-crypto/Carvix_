<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>CARVIX — The right part. Every time.</title>
    <meta name="description" content="Find quality auto parts that fit your car. Search CARVIX by part number or vehicle and shop from trusted sellers.">
    <meta property="og:title" content="CARVIX — The right part. Every time.">
    <meta property="og:description" content="A smarter way to find parts that fit your car.">
    <meta property="og:image" content="{{ asset('images/carvix-engine.jpg') }}">
    <meta name="theme-color" content="#0A1733">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Barlow+Condensed:wght@600;700;800&display=swap" rel="stylesheet">
    <link href="{{ asset('css/landing.css') }}" rel="stylesheet">
    <link href="{{ asset('css/landing-faq.css') }}" rel="stylesheet">
</head>
<body>
    <div class="landing-loader" role="status" aria-live="polite" aria-label="Loading CARVIX" data-landing-loader>
        <div class="landing-loader__content">
            <img class="landing-loader__logo" src="{{ asset('images/carvix-logo-wheel-light.svg') }}" alt="CARVIX">
            <span class="landing-loader__wheel" aria-hidden="true">
                <svg viewBox="0 0 96 96" focusable="false">
                    <circle class="landing-loader__tire" cx="48" cy="48" r="39" />
                    <circle class="landing-loader__rim" cx="48" cy="48" r="27" />
                    <path class="landing-loader__spokes" d="M48 23v17m0 16v17M23 48h17m16 0h17M30.3 30.3l12 12m11.4 11.4 12 12m0-35.4-12 12M42.3 53.7l-12 12" />
                    <circle class="landing-loader__hub" cx="48" cy="48" r="8" />
                </svg>
            </span>
            <p>Getting your parts ready</p>
            <span class="landing-loader__track" aria-hidden="true"><span></span></span>
        </div>
    </div>
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="top-note"><span class="top-note__spark">✦</span> Parts that fit. Sellers you can trust. Welcome to a better way to care for your car.</div>
    <header class="site-header" data-header>
        <div class="header-main wrap">
            <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" data-menu-toggle><span></span><span></span><span></span></button>
            <a class="brand" href="{{ route('home') }}" aria-label="CARVIX home"><img src="{{ asset('images/carvix-logo.svg') }}" alt="CARVIX"></a>
            <form class="quick-search" role="search" action="{{ route('shop.search') }}" method="GET">
                <label class="sr-only" for="quick-search">Search parts, brands or part number</label>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>
                <input id="quick-search" name="q" type="search" value="{{ $search }}" placeholder="Search by part, brand or OE number">
                <button type="submit">Search <span aria-hidden="true">↗</span></button>
            </form>
            <div class="header-actions">
                @auth
                    <a class="header-login" href="{{ auth()->user()->role === 'customer' ? route('home') : route('dashboard') }}">{{ auth()->user()->role === 'customer' ? 'My CARVIX' : 'My workspace' }}</a>
                    <a class="button button--orange header-cta" href="{{ auth()->user()->role === 'customer' ? route('shop.home') : route('dashboard') }}">{{ auth()->user()->role === 'customer' ? 'Browse parts' : 'Open workspace' }} <span aria-hidden="true">↗</span></a>
                @else
                    <a class="header-login" href="{{ route('login') }}">Sign in</a>
                    <a class="button button--orange header-cta" href="{{ route('register') }}">Join CARVIX <span aria-hidden="true">↗</span></a>
                @endauth
            </div>
        </div>
        <div class="nav-row">
            <div class="wrap nav-row__inner">
                <nav class="main-nav" id="main-nav" aria-label="Main navigation" data-main-nav>
                    <a href="{{ route('shop.home') }}">Shop</a><a href="#categories">Categories</a><a href="#featured">Featured parts</a><a href="#fitment">How fitment works</a><a href="#promise">Our promise</a><a href="#reviews">Drivers</a>
                </nav>
                <a class="help-link" href="#contact"><span class="help-dot"></span> Need help finding a part? <strong>Talk to us <span aria-hidden="true">→</span></strong></a>
            </div>
        </div>
    </header>

    <main id="main">
        <section class="hero" aria-labelledby="hero-title">
            <div class="hero-grid wrap">
                <div class="hero-copy reveal">
                    <span class="eyebrow"><i></i> YOUR CAR. THE RIGHT PART.</span>
                    <h1 id="hero-title">The right part.<br><span>Every time.</span></h1>
                    <p>Find parts made for your car, from sellers who know what they’re selling. Less guesswork. More miles.</p>
                    <div class="hero-actions"><a class="button button--orange button--large" href="#find-part">Find your part <span aria-hidden="true">↗</span></a><a class="text-link" href="#how-it-works">See how it works <span aria-hidden="true">↓</span></a></div>
                    <div class="hero-proof"><div class="proof-avatars" aria-hidden="true"><span>C</span><span>V</span><span>+</span></div><div><strong>A better fit starts here</strong><small>Built for real drivers and real sellers</small></div></div>
                </div>
                <div class="hero-visual" aria-label="Detailed automotive engine components">
                    <div class="hero-visual__glow"></div>
                    <img src="{{ asset('images/carvix-engine.jpg') }}" alt="Exploded view of precision engine components" fetchpriority="high">
                    <div class="visual-label visual-label--top"><span class="label-check">✓</span><span><strong>Fitment first</strong><small>Confidence before checkout</small></span></div>
                    <div class="visual-label visual-label--bottom"><span class="label-lines" aria-hidden="true">⌁</span><span><strong>Made to move</strong><small>Parts for every mile ahead</small></span></div>
                    <span class="hero-index" aria-hidden="true">01 / CARVIX</span>
                </div>
            </div>
            <div class="hero-bottomline wrap"><span>PARTS FOR YOUR NEXT CHAPTER</span><div class="hero-bottomline__rule"></div><span>BUILT AROUND THE WAY YOU DRIVE <b>↓</b></span></div>
        </section>

        <section class="find-section" id="find-part" aria-labelledby="find-title">
            <div class="wrap finder-card reveal">
                <div class="finder-heading"><span class="finder-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 11h18l-2-6H5l-2 6Zm1 0v8h16v-8M8 19v-5h8v5M3 11a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg></span><div><span class="eyebrow eyebrow--orange">START WITH YOUR VEHICLE</span><h2 id="find-title">Find parts that fit.</h2><p>Choose your car to see compatible parts from the CARVIX catalog.</p></div></div>
                <form class="vehicle-form" action="{{ route('shop.search') }}" method="GET" data-vehicle-form>
                    <div class="vehicle-field"><label for="vehicle-make">Make</label><select id="vehicle-make" name="make_id" data-make required><option value="">Choose make</option>@foreach($brands as $brand)<option value="{{ $brand->id }}">{{ $brand->name }}</option>@endforeach</select></div>
                    <span class="field-arrow" aria-hidden="true">→</span>
                    <div class="vehicle-field"><label for="vehicle-model">Model</label><select id="vehicle-model" name="model_id" data-model disabled required><option value="">Choose model</option></select></div>
                    <span class="field-arrow" aria-hidden="true">→</span>
                    <div class="vehicle-field"><label for="vehicle-variant">Year / engine</label><select id="vehicle-variant" name="variant_id" data-variant disabled required><option value="">Choose version</option></select></div>
                    <button class="button button--navy vehicle-submit" type="submit" disabled data-vehicle-submit>Show matching parts <span aria-hidden="true">↗</span></button>
                </form>
                <p class="finder-hint"><span aria-hidden="true">ⓘ</span> No vehicle selected? <a href="#featured">Browse all featured parts</a></p>
            </div>
        </section>

        <section class="assurance-strip" aria-label="CARVIX marketplace benefits"><div class="wrap assurance-grid">
            <div class="assurance-item"><span class="assurance-mark">✓</span><div><strong>Fitment you can trust</strong><small>Know it fits before you buy</small></div></div>
            <div class="assurance-item"><span class="assurance-mark">◇</span><div><strong>Independent sellers</strong><small>Real specialists, closer to you</small></div></div>
            <div class="assurance-item"><span class="assurance-mark">↗</span><div><strong>Clear part details</strong><small>Know exactly what you’re getting</small></div></div>
            <div class="assurance-item"><span class="assurance-mark">↺</span><div><strong>Help when you need it</strong><small>Support for the road ahead</small></div></div>
        </div></section>

        <section class="section categories-section" id="categories" aria-labelledby="categories-title">
            <div class="wrap">
                <div class="section-head reveal"><div><span class="eyebrow eyebrow--orange">A GOOD PLACE TO START</span><h2 id="categories-title">Shop by <em>category.</em></h2><p>From everyday maintenance to the parts that make your car yours.</p></div><a class="text-link text-link--dark" href="{{ route('shop.search') }}">Explore all parts <span aria-hidden="true">↗</span></a></div>
                <div class="category-grid">
                    @php
                        $categoryIcons = [
                            'Brakes' => '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>',
                            'Filters' => '<path d="M4 4h16l-6 7v7l-4 2v-9L4 4Z"/>',
                            'Engine' => '<path d="M4 10h3l2-3h6l2 3h3v9H4zM7 10V7M10 14h4m-2-2v4"/>',
                            'Electrical' => '<path d="m13 2-8 12h6l-1 8 9-13h-6l1-7Z"/>',
                            'Suspension' => '<path d="M7 3v18m10-18v18M7 6h10l-10 4h10l-10 4h10l-10 4h10"/>',
                            'Lighting' => '<path d="M4 10h7l8-5v14l-8-5H4zM8 14l2 6"/>',
                            'Wheels' => '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="m12 3 0 6m7 3h-6m-1 9v-6m-7-3h6"/>',
                            'Accessories' => '<path d="M5 4h14v16H5zM9 8h6m-6 4h6m-6 4h3"/>',
                        ];
                    @endphp
                    @forelse($categories->take(8) as $index => $partCategory)
                        @php $displayCategory = $partCategory; $iconKey = collect(array_keys($categoryIcons))->first(fn($key) => str_contains(strtolower($partCategory), strtolower($key))) ?? 'Accessories'; @endphp
                        <a class="category-card reveal" href="{{ route('shop.search', ['category' => $partCategory]) }}"><span class="category-card__number">0{{ $index + 1 }}</span><span class="category-card__icon"><svg viewBox="0 0 24 24" aria-hidden="true">{!! $categoryIcons[$iconKey] !!}</svg></span><strong>{{ $displayCategory }}</strong><span class="category-card__arrow" aria-hidden="true">↗</span></a>
                    @empty
                        @foreach(['Brakes','Filters','Engine','Electrical','Suspension','Lighting','Wheels','Accessories'] as $index => $displayCategory)
                            <a class="category-card reveal" href="{{ route('shop.search', ['category' => $displayCategory]) }}"><span class="category-card__number">0{{ $index + 1 }}</span><span class="category-card__icon"><svg viewBox="0 0 24 24" aria-hidden="true">{!! $categoryIcons[$displayCategory] !!}</svg></span><strong>{{ $displayCategory }}</strong><span class="category-card__arrow" aria-hidden="true">↗</span></a>
                        @endforeach
                    @endforelse
                </div>
            </div>
        </section>

        <section class="featured-section" id="featured" aria-labelledby="featured-title">
            <div class="wrap">
                <div class="section-head section-head--light reveal"><div><span class="eyebrow">FROM THE CARVIX CATALOG</span><h2 id="featured-title">Parts worth <em>knowing.</em></h2><p>{{ $search || $category || $variantId ? 'Matching active listings from our sellers.' : 'Explore a few of the parts available from our sellers.' }}</p></div><span class="catalog-count">{{ $products->count() }} {{ Illuminate\Support\Str::plural('part', $products->count()) }} shown</span></div>
                @if($search || $category || $variantId)
                    <div class="filter-summary reveal"><span>Showing filtered results</span><a href="{{ route('home') }}#featured">Clear filters <span aria-hidden="true">×</span></a></div>
                @endif
                @if($products->isNotEmpty())
                    <div class="product-grid">
                        @foreach($products as $product)
                            @php $photo = $product->images->first()?->url ?? ($product->image_path ? \Illuminate\Support\Facades\Storage::disk('public')->url($product->image_path) : null); @endphp
                            <article class="product-card reveal" data-product-card>
                                <div class="product-image">
                                    @if($photo)<img src="{{ $photo }}" alt="{{ $product->name }}" loading="lazy">@else<span class="product-placeholder" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="12"/><path d="M50 16v22m0 24v22M16 50h22m24 0h22M26 26l16 16m16 16 16 16m0-48L58 42M42 58 26 74"/></svg><small>{{ $product->category ?: 'CARVIX PART' }}</small></span>@endif
                                    <span class="fit-tag"><i></i> {{ $product->carVariants->isNotEmpty() ? 'Vehicle fitment listed' : 'Fitment details available' }}</span>
                                    <span class="product-index">{{ str_pad((string) $loop->iteration, 2, '0', STR_PAD_LEFT) }}</span>
                                </div>
                                <div class="product-info"><div class="product-category">{{ $product->category ?: 'AUTO PART' }} <span>•</span> {{ $product->seller?->store_name ?: 'CARVIX seller' }}</div><h3>{{ $product->name }}</h3><p class="product-sku">PART NO. {{ $product->sku }}</p><div class="product-bottom"><strong>{{ number_format((float) $product->price, 2) }} <small>{{ $product->currency }}</small></strong><a href="{{ route('shop.product', \Illuminate\Support\Str::slug($product->name)) }}" aria-label="View {{ $product->name }} in the shop">View part <span aria-hidden="true">↗</span></a></div></div>
                            </article>
                        @endforeach
                    </div>
                @else
                    <div class="empty-catalog reveal"><span aria-hidden="true">⌕</span><h3>{{ $search || $category || $variantId ? 'No matching parts yet.' : 'New parts are on the way.' }}</h3><p>{{ $search || $category || $variantId ? 'Try another search or clear your filters to explore the full catalog.' : 'Approved active seller listings will appear here as the catalog grows.' }}</p>@if($search || $category || $variantId)<a class="button button--orange" href="{{ route('home') }}#featured">Browse all parts</a>@endif</div>
                @endif
                <div class="catalog-foot"><span>Every listing is provided by an independent CARVIX seller.</span><a href="{{ url('/register') }}">Become a seller <span aria-hidden="true">↗</span></a></div>
            </div>
        </section>

        <section class="fitment-section section" id="fitment" aria-labelledby="fitment-title">
            <div class="wrap fitment-layout">
                <div class="fitment-art reveal"><div class="fitment-art__frame"><img src="{{ asset('images/carvix-engine.jpg') }}" alt="Layered precision engine parts" loading="lazy"><span class="art-stamp">CARVIX<br><b>FITMENT</b></span><div class="art-caption"><span>ENGINEERED FOR YOUR VEHICLE</span><i></i></div></div><span class="fitment-outline" aria-hidden="true"></span></div>
                <div class="fitment-copy reveal"><span class="eyebrow eyebrow--orange">A SMARTER WAY TO SHOP</span><h2 id="fitment-title">A better fit.<br><em>From the start.</em></h2><p>Vehicle compatibility shouldn’t be a guessing game. Start with your car, then explore parts with fitment information right there in the listing.</p><div class="fitment-points"><div><span>01</span><p><strong>Choose your vehicle</strong><small>Make, model and engine help narrow the search.</small></p></div><div><span>02</span><p><strong>Compare with confidence</strong><small>Part details and compatible versions are easy to check.</small></p></div><div><span>03</span><p><strong>Connect with a seller</strong><small>Get the details you need before moving forward.</small></p></div></div><a class="button button--navy" href="#find-part">Find a compatible part <span aria-hidden="true">↗</span></a></div>
            </div>
        </section>

        <section class="promise-section" id="promise" aria-labelledby="promise-title"><div class="promise-inner wrap reveal"><span class="eyebrow">THE CARVIX PROMISE</span><span class="promise-mark" aria-hidden="true">✳</span><h2 id="promise-title">More confidence<br>in every <em>part.</em></h2><p>Clear listings. Fitment information. Sellers who understand their inventory. That’s the kind of parts marketplace we’re building.</p><a class="button button--orange button--large" href="#featured">Explore the catalog <span aria-hidden="true">↗</span></a><span class="promise-index" aria-hidden="true">02—04</span></div></section>

        <section class="how-section section" id="how-it-works" aria-labelledby="how-title"><div class="wrap"><div class="section-head reveal"><div><span class="eyebrow eyebrow--orange">NO MORE PARTS GUESSWORK</span><h2 id="how-title">Simple as <em>1, 2, 3.</em></h2><p>A clearer path from “I need a part” to “that’s the one.”</p></div></div><div class="steps-grid"><article class="step-card reveal"><span class="step-number">01</span><div class="step-icon" aria-hidden="true">⌕</div><h3>Search your way</h3><p>Start with a part name or number, or choose your vehicle to narrow the field.</p><span class="step-line"></span></article><article class="step-card reveal"><span class="step-number">02</span><div class="step-icon" aria-hidden="true">◉</div><h3>Check the details</h3><p>Review the listing, seller, price and vehicle fitment information in one place.</p><span class="step-line"></span></article><article class="step-card reveal"><span class="step-number">03</span><div class="step-icon" aria-hidden="true">↗</div><h3>Move with confidence</h3><p>Sign in to connect with the seller and take the next step toward the right part.</p><span class="step-line"></span></article></div></div></section>

        <section class="reviews-section section" id="reviews" aria-labelledby="reviews-title"><div class="wrap reviews-layout"><div class="reviews-heading reveal"><span class="eyebrow eyebrow--orange">BUILT FOR THE PEOPLE WHO DRIVE</span><h2 id="reviews-title">Good parts.<br><em>Good people.</em></h2><p>We’re creating a marketplace where clear information and knowledgeable sellers make the experience better.</p><div class="reviews-note"><span aria-hidden="true">✦</span><span><strong>Customer stories coming soon</strong><small>We’ll share verified CARVIX reviews here as buyers join.</small></span></div></div><div class="review-cards"><article class="review-card reveal"><span class="review-quote" aria-hidden="true">“</span><p>“I finally know what to check before choosing a replacement part.”</p><div class="review-by"><span class="review-avatar">D</span><span><strong>Driver story</strong><small>Placeholder — replace with verified review</small></span><span class="review-stars" aria-label="Example rating">★★★★★</span></div></article><article class="review-card review-card--accent reveal"><span class="review-quote" aria-hidden="true">“</span><p>“The fitment details make it easier to explain exactly what we stock.”</p><div class="review-by"><span class="review-avatar">S</span><span><strong>Seller story</strong><small>Placeholder — replace with verified review</small></span><span class="review-stars" aria-label="Example rating">★★★★★</span></div></article></div></div></section>

        <section class="faq-section section" id="faq" aria-labelledby="faq-title"><div class="wrap faq-layout"><div class="faq-heading reveal"><span class="eyebrow eyebrow--orange">A FEW QUICK ANSWERS</span><h2 id="faq-title">Good to <em>know.</em></h2><p>Helpful details for your first visit to CARVIX.</p><a class="text-link text-link--dark" href="#contact">Still have a question? <span aria-hidden="true">↗</span></a></div><div class="faq-list reveal"><details><summary>How do I know a part fits my car?<span aria-hidden="true">+</span></summary><p>Choose your make, model and vehicle version in the fitment finder. Listings show the compatibility information provided for each part.</p></details><details><summary>Where do CARVIX listings come from?<span aria-hidden="true">+</span></summary><p>Listings are provided by marketplace sellers. Check each listing for its part number, condition, price and seller details.</p></details><details><summary>Can I sell parts on CARVIX?<span aria-hidden="true">+</span></summary><p>Yes. Create an account and follow the seller registration steps to apply for a CARVIX seller workspace.</p></details><details><summary>What if I need help choosing?<span aria-hidden="true">+</span></summary><p>Review the fitment details and contact the seller through the marketplace before you proceed if you need more information.</p></details></div></div></section>

        <section class="cta-section" id="contact"><div class="wrap cta-panel reveal"><div class="cta-orbit cta-orbit--one" aria-hidden="true"></div><div class="cta-orbit cta-orbit--two" aria-hidden="true"></div><div class="cta-content"><span class="eyebrow">YOUR NEXT PART STARTS HERE</span><h2>Keep your car<br><em>moving forward.</em></h2><p>{{ auth()->check() ? 'Your CARVIX account is ready. Explore the catalog or choose your vehicle to find compatible parts.' : 'Join CARVIX to find the right parts, follow your orders and connect with the people behind the listings.' }}</p><div class="cta-actions">
            @auth
                @if(auth()->user()->role === 'customer')
                    <a class="button button--orange button--large" href="{{ route('shop.home') }}">Browse parts <span aria-hidden="true">↗</span></a>
                    <a class="cta-secondary" href="#find-part">Find parts for my car</a>
                @else
                    <a class="button button--orange button--large" href="{{ route('dashboard') }}">Open my workspace <span aria-hidden="true">↗</span></a>
                    <a class="cta-secondary" href="{{ route('shop.home') }}">Explore the catalog</a>
                @endif
            @else
                <a class="button button--orange button--large" href="{{ route('shop.home') }}">Browse parts <span aria-hidden="true">↗</span></a>
                <a class="cta-secondary" href="{{ url('/register') }}">Create your account</a>
            @endauth
        </div></div><img class="cta-logo-mark" src="{{ asset('images/carvix-logo-wheel-light.svg') }}" alt="" loading="lazy"></div></section>
    </main>

    <footer class="site-footer"><div class="wrap footer-main"><div class="footer-brand"><a href="{{ route('home') }}" aria-label="CARVIX home"><img src="{{ asset('images/carvix-logo-wheel-light.svg') }}" alt="CARVIX"></a><p>The right part, for the road ahead.</p><span class="footer-location"><i></i> Built for drivers everywhere</span></div><div class="footer-col"><strong>Explore</strong><a href="{{ route('shop.home') }}">Shop all parts</a><a href="#categories">Categories</a><a href="#featured">Featured parts</a><a href="#fitment">Vehicle fitment</a></div><div class="footer-col"><strong>Your account</strong><a href="{{ url('/login') }}">Sign in</a><a href="{{ url('/register') }}">Create account</a><a href="{{ url('/register') }}">Sell on CARVIX</a></div><div class="footer-contact"><strong>Need a hand?</strong><p>We’re here to help you find your way around the marketplace.</p><a href="mailto:hello@carvix.example">hello@carvix.example <span aria-hidden="true">↗</span></a></div></div><div class="wrap footer-bottom"><span>© {{ date('Y') }} CARVIX. All rights reserved.</span><span>Parts shopping, with more confidence.</span><a href="#main">Back to top ↑</a></div></footer>

    <script id="vehicle-data" type="application/json">@json($vehicleOptions)</script>
    <script src="{{ asset('js/landing.js') }}" defer></script>
</body>
</html>
