@props(['state' => 'unverified'])
@php
    $compatibility = [
        'confirmed' => ['✓', 'Confirmed fit', 'confirmed'],
        'possible' => ['◷', 'Possible fit', 'possible'],
        'incompatible' => ['×', 'Incompatible', 'incompatible'],
        'unverified' => ['?', 'Not verified', 'unverified'],
    ][$state] ?? ['?', 'Not verified', 'unverified'];
@endphp
<span class="compat-badge compat-badge--{{ $compatibility[2] }}"><span aria-hidden="true">{{ $compatibility[0] }}</span>{{ $compatibility[1] }}</span>
