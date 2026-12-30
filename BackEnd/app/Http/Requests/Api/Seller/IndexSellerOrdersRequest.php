<?php

namespace App\Http\Requests\Api\Seller;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexSellerOrdersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'fulfillment_status' => ['sometimes', 'nullable', Rule::in([
                'unfulfilled', 'pending', 'preparing', 'cancelled', 'shipped', 'delivered',
            ])],
            'date_from' => ['sometimes', 'nullable', 'date'],
            'date_to' => ['sometimes', 'nullable', 'date', Rule::when($this->filled('date_from'), 'after_or_equal:date_from')],
            'sort' => ['sometimes', Rule::in(['placed_at', 'order_number', 'grand_total', 'fulfillment_status'])],
            'direction' => ['sometimes', Rule::in(['asc', 'desc'])],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
