<?php

namespace App\Http\Requests\Api\Seller;

use App\Models\Product;
use App\Models\Seller;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

abstract class SellerProductRequest extends FormRequest
{
    private ?Seller $resolvedSeller = null;

    public function authorize(): bool
    {
        $this->seller();

        return true;
    }

    public function seller(): Seller
    {
        if ($this->resolvedSeller) {
            return $this->resolvedSeller;
        }

        $user = $this->user();
        $seller = Seller::query()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'store_name' => Str::limit(trim($user->name).' Store', 150, ''),
                'approval_status' => 'pending',
            ]
        );

        abort_unless($seller->is_active, 403, 'This seller account is inactive.');

        return $this->resolvedSeller = $seller;
    }

    protected function productRules(bool $creating, ?Product $product = null): array
    {
        $seller = $this->seller();
        $uniqueSku = Rule::unique('products', 'sku')->where('seller_id', $seller->id);
        if ($product) {
            $uniqueSku->ignore($product->id);
        }

        return [
            'name' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'category' => [$creating ? 'required' : 'sometimes', 'string', 'max:120'],
            'sku' => [$creating ? 'required' : 'sometimes', 'string', 'max:100', $uniqueSku],
            'manufacturer_id' => [
                $creating ? 'required' : 'sometimes',
                'integer',
                Rule::exists('manufacturers', 'id'),
                Rule::exists('seller_manufacturer', 'manufacturer_id')->where('seller_id', $seller->id),
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'price' => [$creating ? 'required' : 'sometimes', 'numeric', 'min:0'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'stock_quantity' => [$creating ? 'required' : 'sometimes', 'integer', 'min:0'],
            'variant_ids' => [$creating ? 'required' : 'sometimes', 'array', 'min:1'],
            'variant_ids.*' => ['integer', 'distinct', 'exists:car_variants,id'],
            'replace_fitment' => ['sometimes', 'boolean'],
            'images' => [$creating ? 'required' : 'sometimes', 'array', 'min:'.($creating ? 1 : 0), 'max:8'],
            'images.*' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,avif', 'max:4096'],
            'remove_image_ids' => ['sometimes', 'array'],
            'remove_image_ids.*' => ['integer', 'distinct'],
        ];
    }

    public function messages(): array
    {
        return [
            'manufacturer_id.required' => 'Select a manufacturer assigned to your seller account.',
            'manufacturer_id.exists' => 'The selected manufacturer does not exist or is not assigned to your seller account.',
        ];
    }
}
