<?php

return [
    // Simulation never collects card details or moves real money.
    'simulated_payments_enabled' => env('SIMULATED_PAYMENTS_ENABLED', false),
    'commission_bps' => env('MARKETPLACE_COMMISSION_BPS', 1000),
];
