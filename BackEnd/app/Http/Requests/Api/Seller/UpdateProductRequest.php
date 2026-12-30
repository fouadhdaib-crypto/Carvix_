<?php

namespace App\Http\Requests\Api\Seller;

use App\Models\Product;

class UpdateProductRequest extends SellerProductRequest
{
    public function authorize(): bool
    {
        $seller = $this->seller();
        $product = $this->route('product');

        abort_unless($product instanceof Product && $product->seller_id === $seller->id, 404);

        return true;
    }

    public function rules(): array
    {
        $product = $this->route('product');

        return $this->productRules(creating: false, product: $product instanceof Product ? $product : null);
    }
}
