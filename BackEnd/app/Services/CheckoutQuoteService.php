<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class CheckoutQuoteService
{
    public const DELIVERY_OPTIONS = ['standard'];

    public function __construct(private PaymentMoney $money) {}

    public function quote(User $user, bool $lock = false): array
    {
        $cartQuery = Cart::query()->where('user_id', $user->id)->where('status', 'active');
        if ($lock) {
            $cartQuery->lockForUpdate();
        }
        $cart = $cartQuery->first();
        if ($cart === null) {
            $this->emptyCart();
        }
        $itemQuery = $cart->items()->orderBy('product_id');
        if ($lock) {
            $itemQuery->lockForUpdate();
        }
        $items = $itemQuery->get();
        if ($items->isEmpty()) {
            $this->emptyCart();
        }
        $productQuery = Product::query()->whereIn('id', $items->pluck('product_id'))->orderBy('id');
        if ($lock) {
            $productQuery->lockForUpdate();
        }
        if ($lock) {
            $productQuery->with(['seller' => fn ($seller) => $seller->lockForUpdate()]);
        } else {
            $productQuery->with('seller');
        }
        $products = $productQuery->get()->keyBy('id');
        $lines = [];
        $currency = null;
        $subtotal = 0;
        foreach ($items as $item) {
            $product = $products->get($item->product_id);
            $quantity = (int) $item->quantity;
            $this->ensureAvailable($product, $quantity);
            $currency ??= $product->currency;
            if ($currency !== $product->currency) {
                throw ValidationException::withMessages(['cart' => ['Checkout requires a single currency.']]);
            }
            $unit = $this->money->checkoutUnitMinor((string) $product->price, $currency);
            $line = $unit * $quantity;
            if ($unit <= 0 || $line > 999999999999) {
                throw ValidationException::withMessages(['price' => ['The product total is outside the supported range.']]);
            }
            $lines[] = compact('product', 'quantity', 'unit', 'line');
            $subtotal += $line;
        }
        $maximum = $currency === 'JOD' ? 999999999999 : 99999999999;
        if ($subtotal > $maximum) {
            throw ValidationException::withMessages(['cart' => ['The order total exceeds the supported limit.']]);
        }
        $signature = array_map(fn ($line) => [
            $line['product']->id, $line['product']->seller_id, $line['quantity'], $line['unit'],
        ], $lines);

        return [
            'cart_id' => $cart->id, 'currency' => $currency, 'lines' => $lines,
            'subtotal' => $subtotal, 'delivery' => 0, 'total' => $subtotal,
            'fingerprint' => hash('sha256', json_encode([$cart->id, $currency, $signature], JSON_THROW_ON_ERROR)),
        ];
    }

    public function display(array $quote): array
    {
        $currency = $quote['currency'];

        return [
            'currency' => $currency,
            'items' => array_map(function ($line) use ($currency) {
                $product = $line['product'];
                return [
                    'id' => $product->id, 'name' => $product->name, 'quantity' => $line['quantity'],
                    'image_url' => $product->image_path ? Storage::disk('public')->url($product->image_path) : null,
                    'unit_price' => $this->money->toDecimal($line['unit'], $currency),
                    'line_total' => $this->money->toDecimal($line['line'], $currency),
                ];
            }, $quote['lines']),
            'subtotal' => $this->money->toDecimal($quote['subtotal'], $currency),
            'delivery' => $this->money->toDecimal($quote['delivery'], $currency),
            'total' => $this->money->toDecimal($quote['total'], $currency),
        ];
    }

    private function emptyCart(): never
    {
        throw ValidationException::withMessages(['cart' => ['Your cart is empty.']]);
    }

    private function ensureAvailable(?Product $product, int $quantity): void
    {
        if ($product === null || $product->status !== 'active' || ! $product->is_active
            || $product->seller === null || $product->seller->approval_status !== 'approved'
            || ! $product->seller->is_active || $quantity < 1 || $product->stock_quantity < $quantity) {
            throw ValidationException::withMessages(['cart' => ['A product or seller is unavailable, or stock has changed.']]);
        }
    }
}
