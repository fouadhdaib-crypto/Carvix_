<?php

namespace App\Http\Requests\Api\Seller;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSellerOrderStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in([
                'pending', 'preparing', 'cancelled', 'shipped', 'delivered',
            ])],
            'shipping_carrier' => ['sometimes', 'nullable', 'string', 'max:80', 'prohibited_unless:status,shipped'],
            'tracking_number' => ['sometimes', 'nullable', 'string', 'max:120', 'prohibited_unless:status,shipped'],
        ];
    }
}
