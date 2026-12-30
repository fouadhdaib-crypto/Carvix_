<?php

namespace App\Http\Controllers\Api\Customer;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Product;
use App\Services\PaymentMoney;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use OpenApi\Attributes as OA;

class CartController extends Controller
{
    public function __construct(private PaymentMoney $money) {}

    #[OA\Get(
        path: '/api/customer/cart',
        operationId: 'getCustomerCart',
        summary: 'Get the signed-in customer cart',
        description: 'Returns only the cart that belongs to the authenticated customer. Prices and stock are the current product values.',
        tags: ['Customer cart'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Customer cart', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCartResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
        ]
    )]
    public function show(Request $request): JsonResponse
    {
        $cart = $this->getCustomerCart($request);
        $cart->load($this->cartItemRelations());

        return response()->json(['data' => $this->cartData($cart)]);
    }

    #[OA\Post(
        path: '/api/customer/cart/items',
        operationId: 'addCustomerCartItem',
        summary: 'Add a product to the signed-in customer cart',
        description: 'Adds the requested quantity to an existing line for the same product. Only active products can be added, and quantity cannot exceed available stock.',
        tags: ['Customer cart'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            type: 'object',
            required: ['product_id', 'quantity'],
            properties: [
                new OA\Property(property: 'product_id', type: 'integer', example: 24),
                new OA\Property(property: 'quantity', type: 'integer', minimum: 1, example: 2),
            ]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Cart item added', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCartResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Product not found or inactive'),
            new OA\Response(response: 422, description: 'Invalid quantity or insufficient stock', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $product = $this->findActiveProduct((int) $data['product_id']);
        $cart = $this->getCustomerCart($request);

        DB::transaction(function () use ($cart, $product, $data): void {
            $lockedCart = Cart::query()->whereKey($cart->getKey())->lockForUpdate()->firstOrFail();
            $cartItem = $lockedCart->items()->where('product_id', $product->getKey())->lockForUpdate()->first();
            $currentQuantity = 0;
            if ($cartItem !== null) {
                $currentQuantity = (int) $cartItem->quantity;
            }

            $newQuantity = $currentQuantity + (int) $data['quantity'];
            $this->ensureStockIsAvailable($product, $newQuantity);

            if ($cartItem === null) {
                $lockedCart->items()->create([
                    'product_id' => $product->getKey(),
                    'quantity' => $newQuantity,
                ]);
            } else {
                $cartItem->quantity = $newQuantity;
                $cartItem->save();
            }
        });

        return $this->cartResponse($cart, 'Product added to cart.');
    }

    #[OA\Patch(
        path: '/api/customer/cart/items/{cartItem}',
        operationId: 'updateCustomerCartItem',
        summary: 'Change the quantity of a cart item',
        description: 'The cart item must belong to the signed-in customer. Quantity is set to the supplied value.',
        tags: ['Customer cart'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'cartItem', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 81))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            type: 'object',
            required: ['quantity'],
            properties: [new OA\Property(property: 'quantity', type: 'integer', minimum: 1, example: 3)]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Cart quantity updated', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCartResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Cart item not found for this customer'),
            new OA\Response(response: 422, description: 'Invalid quantity or insufficient stock', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function update(Request $request, int $cartItem): JsonResponse
    {
        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $cart = $this->getCustomerCart($request);
        $item = $cart->items()->findOrFail($cartItem);
        $product = $this->findActiveProduct((int) $item->product_id);

        $this->ensureStockIsAvailable($product, (int) $data['quantity']);

        $item->quantity = (int) $data['quantity'];
        $item->save();

        return $this->cartResponse($cart, 'Cart quantity updated.');
    }

    #[OA\Delete(
        path: '/api/customer/cart/items/{cartItem}',
        operationId: 'removeCustomerCartItem',
        summary: 'Remove one item from the signed-in customer cart',
        tags: ['Customer cart'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'cartItem', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 81))],
        responses: [
            new OA\Response(response: 200, description: 'Cart item removed', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCartResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
            new OA\Response(response: 404, description: 'Cart item not found for this customer'),
        ]
    )]
    public function destroy(Request $request, int $cartItem): JsonResponse
    {
        $cart = $this->getCustomerCart($request);
        $item = $cart->items()->findOrFail($cartItem);
        $item->delete();

        return $this->cartResponse($cart, 'Product removed from cart.');
    }

    #[OA\Delete(
        path: '/api/customer/cart/items',
        operationId: 'clearCustomerCart',
        summary: 'Remove all items from the signed-in customer cart',
        tags: ['Customer cart'],
        security: [['sanctum' => []]],
        responses: [
            new OA\Response(response: 200, description: 'Cart cleared', content: new OA\JsonContent(ref: '#/components/schemas/CustomerCartResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Customer role required'),
        ]
    )]
    public function clear(Request $request): JsonResponse
    {
        $cart = $this->getCustomerCart($request);
        $cart->items()->delete();

        return $this->cartResponse($cart, 'Cart cleared.');
    }

    private function getCustomerCart(Request $request): Cart
    {
        return Cart::query()->firstOrCreate(
            ['user_id' => $request->user()->getKey()],
            ['status' => 'active']
        );
    }

    private function findActiveProduct(int $productId): Product
    {
        $product = Product::query()->findOrFail($productId);

        if ($product->status !== 'active' || $product->is_active !== true || !$product->seller?->is_active) {
            abort(404, 'Product not found or inactive.');
        }

        return $product;
    }

    private function ensureStockIsAvailable(Product $product, int $quantity): void
    {
        if ($quantity > (int) $product->stock_quantity) {
            throw ValidationException::withMessages([
                'quantity' => ['The requested quantity exceeds the available stock.'],
            ]);
        }
    }

    /** @return array<int, string> */
    private function cartItemRelations(): array
    {
        return [
            'items.product.images',
            'items.product.manufacturer:id,name',
            'items.product.seller:id,store_name,is_active',
        ];
    }

    private function cartResponse(Cart $cart, string $message): JsonResponse
    {
        $cart->load($this->cartItemRelations());

        return response()->json([
            'data' => $this->cartData($cart),
            'message' => $message,
        ]);
    }

    /** @return array<string, mixed> */
    private function cartData(Cart $cart): array
    {
        $items = [];
        $totalsByCurrency = [];
        $itemCount = 0;

        foreach ($cart->items as $item) {
            $product = $item->product;
            if ($product === null) {
                continue;
            }

            $quantity = (int) $item->quantity;
            $currency = (string) $product->currency;
            $unit = $this->money->checkoutUnitMinor((string) $product->price, $currency);
            $lineTotal = $unit * $quantity;
            if (!array_key_exists($currency, $totalsByCurrency)) {
                $totalsByCurrency[$currency] = 0;
            }
            $totalsByCurrency[$currency] += $lineTotal;
            $itemCount += $quantity;

            $items[] = [
                'id' => $item->id,
                'quantity' => $quantity,
                'line_total' => $this->money->toDecimal($lineTotal, $currency),
                'is_available' => $product->status === 'active' && $product->is_active === true && $product->seller?->is_active && $product->stock_quantity > 0,
                'product' => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'sku' => $product->sku,
                    'price' => $this->money->toDecimal($unit, $currency),
                    'currency' => $currency,
                    'stock_quantity' => $product->stock_quantity,
                    'image_url' => $this->productImageUrl($product),
                    'manufacturer' => $product->manufacturer,
                    'seller' => $product->seller,
                ],
            ];
        }

        $totals = [];
        foreach ($totalsByCurrency as $currency => $subtotal) {
            $totals[] = [
                'currency' => $currency,
                'subtotal' => $this->money->toDecimal($subtotal, $currency),
            ];
        }

        return [
            'id' => $cart->id,
            'status' => $cart->status,
            'item_count' => $itemCount,
            'items' => $items,
            'totals' => $totals,
        ];
    }

    private function productImageUrl(Product $product): ?string
    {
        $firstImage = $product->images->first();
        if ($firstImage !== null) {
            return $firstImage->url;
        }

        if ($product->image_path !== null && $product->image_path !== '') {
            return Storage::disk('public')->url($product->image_path);
        }

        return null;
    }

}
