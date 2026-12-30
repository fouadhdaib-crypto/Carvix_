<?php

namespace App\Services;

use App\Models\Payment;
use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CheckoutProgressService
{
    public const STEPS = ['address', 'delivery', 'review', 'payment'];

    public function __construct(private CheckoutQuoteService $quotes) {}

    public function load(Request $request, array $quote): array
    {
        abort_unless($request->hasSession(), 409, 'A checkout session is required.');
        $user = $request->user();
        $state = $request->session()->get('checkout.'.$user->id, []);
        $address = null;
        if (! empty($state['address_id'])) {
            $address = $user->addresses()->find($state['address_id']);
        }
        $addressHash = $address ? self::hashAddress($address) : null;
        if (($state['fingerprint'] ?? null) !== $quote['fingerprint']
            || ($state['address_hash'] ?? null) !== $addressHash
            || (! empty($state['address_id']) && $address === null)) {
            $state = [];
        }

        return array_merge([
            'completed' => 0, 'address_id' => null, 'delivery' => null, 'address_hash' => null,
        ], $state, ['fingerprint' => $quote['fingerprint']]);
    }

    public function advance(Request $request, array $data): array
    {
        $quote = $this->quotes->quote($request->user());
        $state = $this->load($request, $quote);
        $index = array_search($data['step'], self::STEPS, true);
        abort_if($index === false || $index > $state['completed'] || $index === 3, 409, 'Complete the previous checkout steps first.');

        if ($data['step'] === 'address') {
            $address = $request->user()->addresses()->find($data['address_id'] ?? null);
            if ($address === null) {
                throw ValidationException::withMessages(['address_id' => ['Select a saved delivery address belonging to your account.']]);
            }
            $hash = self::hashAddress($address);
            if ($state['address_id'] !== $address->id || $state['address_hash'] !== $hash) {
                $state['completed'] = 0;
                $state['delivery'] = null;
            }
            $state['address_id'] = $address->id;
            $state['address_hash'] = $hash;
        }
        if ($data['step'] === 'delivery') {
            if (! in_array($data['delivery'] ?? null, CheckoutQuoteService::DELIVERY_OPTIONS, true)) {
                throw ValidationException::withMessages(['delivery' => ['Select a valid delivery option.']]);
            }
            if ($state['delivery'] !== $data['delivery']) {
                $state['completed'] = 1;
            }
            $state['delivery'] = $data['delivery'];
        }
        $state['completed'] = max($state['completed'], $index + 1);
        $request->session()->put('checkout.'.$request->user()->id, $state);

        return [$state, $quote, self::STEPS[$index + 1]];
    }

    public function pay(Request $request, string $key, SimulatedPaymentService $payments, ?int $addressId = null): Payment
    {
        // An already completed request can be retried after the cart was cleared.
        $existing = Payment::query()->where('idempotency_key', 'simulation:'.$request->user()->id.':'.$key)
            ->whereHas('order', fn ($query) => $query->where('user_id', $request->user()->id))->first();
        if ($existing !== null) {
            return $existing->load('order');
        }
        $quote = $this->quotes->quote($request->user());
        $state = $this->load($request, $quote);
        abort_unless($state['completed'] === 3 && $state['address_id'] && $state['delivery'], 409, 'Complete the checkout steps before paying.');
        abort_if($addressId !== null && $addressId !== (int) $state['address_id'], 409, 'Review the selected address first.');

        return $payments->checkout($request->user(), (int) $state['address_id'], $key, $state['delivery'], $state['fingerprint'], $state['address_hash']);
    }

    public static function hashAddress(UserAddress $address): string
    {
        return hash('sha256', json_encode($address->only(['label', 'name', 'phone', 'address', 'city', 'district', 'notes']), JSON_THROW_ON_ERROR));
    }
}
