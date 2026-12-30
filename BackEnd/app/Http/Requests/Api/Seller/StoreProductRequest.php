<?php

namespace App\Http\Requests\Api\Seller;

class StoreProductRequest extends SellerProductRequest
{
    public function rules(): array
    {
        return $this->productRules(creating: true);
    }
}
