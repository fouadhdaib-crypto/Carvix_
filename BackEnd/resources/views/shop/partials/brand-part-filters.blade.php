<section class="shop-make-filter" aria-labelledby="shop-make-title" data-brand-part-filters>
    <div class="shop-section-title"><div><span class="eyebrow eyebrow--orange">FIND PARTS FOR YOUR CAR</span><h2 id="shop-make-title">Choose your car company</h2><p>Choose a make to see active products listed for its vehicles.</p></div></div>
    <div class="shop-make-grid" role="group" aria-label="Filter products by car company">
        @foreach([
            ['Toyota', 'car-brands/toyota.png'],
            ['BMW', 'car-brands/bmw.jpg'],
            ['Honda', 'car-brands/honda.png'],
            ['Mercedes-Benz', 'car-brands/mercedes.jpg'],
            ['Hyundai', 'car-brands/hyundai.svg'],
            ['BYD', 'car-brands/byd.png'],
            ['Changan', 'car-brands/changan.png'],
        ] as [$make, $logo])
            <button class="shop-make-card" type="button" data-brand-filter="{{ $make }}" aria-pressed="false">
                <span class="shop-make-logo"><img src="{{ asset('images/'.$logo) }}" alt="" loading="lazy"></span>
                <span class="shop-make-name">{{ $make }}</span>
                <span class="shop-make-action">View parts <span aria-hidden="true">↗</span></span>
            </button>
        @endforeach
    </div>

    <section class="shop-part-filter" data-part-filter-section hidden aria-labelledby="shop-part-title">
        <div class="shop-section-title"><div><span class="eyebrow eyebrow--orange" data-selected-brand-kicker>SELECTED MAKE</span><h2 id="shop-part-title"><span data-selected-brand-label></span> parts</h2><p>Choose a major part group, or keep “All parts” selected.</p></div></div>
        <div class="shop-part-grid" role="group" aria-label="Filter by major car part">
            @foreach([
                ['All parts', 'all', 'All active parts', 'all-parts'],
                ['Engine', 'engine', 'engine motor oil filter', 'parts/defaults/turbocharger.png'],
                ['Brakes', 'brakes', 'brake rotor pad disc', 'parts/defaults/brake-rotor.png'],
                ['Filters', 'filters', 'filter air oil cabin', 'parts/defaults/air-filter.png'],
                ['Electrical', 'electrical', 'electrical alternator sensor spark ignition', 'parts/electrical-generated.png'],
                ['Suspension', 'suspension', 'suspension steering shock strut', 'parts/defaults/coilover.png'],
                ['Cooling', 'cooling', 'cooling radiator coolant', 'parts/cooling.jpg'],
                ['Lighting', 'lighting', 'light lamp headlight', 'parts/lighting-upload.jpg'],
                ['Wheels', 'wheels', 'wheel tire rim', 'parts/wheels-upload.webp'],
                ['Transmission', 'transmission', 'transmission clutch gear', 'parts/transmission.jpg'],
            ] as [$label, $key, $keywords, $image])
                <button class="shop-part-card" type="button" data-part-filter="{{ $key }}" data-part-keywords="{{ $keywords }}" aria-pressed="{{ $key === 'all' ? 'true' : 'false' }}">
                    <span class="shop-part-image"><img src="{{ asset($key === 'all' ? 'images/carvix-engine.jpg' : 'images/'.$image) }}" alt="" loading="lazy"><span class="shop-part-image-label">CARVIX PARTS</span></span>
                    <span class="shop-part-name">{{ $label }}</span>
                    <span class="shop-part-action">Show {{ strtolower($label) }} <span aria-hidden="true">↗</span></span>
                </button>
            @endforeach
        </div>
    </section>
</section>
