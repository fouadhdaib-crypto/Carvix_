<?php

namespace App\Http\Requests\Api\Admin;

use Illuminate\Foundation\Http\FormRequest;

class SyncSellerManufacturersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'manufacturer_ids' => ['present', 'array'],
            'manufacturer_ids.*' => ['required', 'integer', 'distinct', 'exists:manufacturers,id'],
            'confirm' => ['sometimes', 'boolean'],
        ];
    }
}
