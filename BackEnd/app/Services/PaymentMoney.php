<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

class PaymentMoney
{
    public function decimalPlaces(string $currency): int
    {
        if ($currency === 'JOD') {
            return 3;
        }

        if ($currency === 'USD') {
            return 2;
        }

        throw ValidationException::withMessages(['currency' => ['Only JOD and USD are supported.']]);
    }

    public function toMinor(string $amount, string $currency): int
    {
        $places = $this->decimalPlaces($currency);
        if (! preg_match('/^(\d+)(?:\.(\d+))?$/', $amount, $matches)) {
            throw ValidationException::withMessages(['price' => ['Invalid product price.']]);
        }

        $fraction = str_pad($matches[2] ?? '', $places, '0');
        if (trim(substr($fraction, $places), '0') !== '') {
            throw ValidationException::withMessages(['price' => ['Price has too many decimal places for its currency.']]);
        }

        return (int) $matches[1] * (10 ** $places) + (int) substr($fraction, 0, $places);
    }

    public function toDecimal(int $amount, string $currency): string
    {
        $places = $this->decimalPlaces($currency);
        $factor = 10 ** $places;

        return intdiv($amount, $factor).'.'.str_pad((string) ($amount % $factor), $places, '0', STR_PAD_LEFT);
    }

    // Checkout displays two decimal places. Round each unit before multiplying by quantity.
    public function checkoutUnitMinor(string $amount, string $currency): int
    {
        $places = $this->decimalPlaces($currency);
        if (! preg_match('/^(\d+)(?:\.(\d+))?$/', $amount, $matches)) {
            throw ValidationException::withMessages(['price' => ['Invalid product price.']]);
        }
        $fraction = str_pad($matches[2] ?? '', 3, '0');
        $hundredths = (int) $matches[1] * 100 + (int) substr($fraction, 0, 2);
        if ((int) $fraction[2] >= 5) {
            $hundredths++;
        }

        return $hundredths * (10 ** ($places - 2));
    }

    public function commission(int $gross, int $basisPoints): int
    {
        return intdiv($gross * $basisPoints + 5000, 10000);
    }
}
