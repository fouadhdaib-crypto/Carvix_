<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Seller\UpdateSellerStoreRequest;
use App\Http\Resources\Api\Seller\StoreResource;
use App\Models\Seller;
use Illuminate\Http\Request;

class StoreController extends Controller
{
    public function show(Request $request): StoreResource
    {
        return new StoreResource($this->sellerFor($request));
    }

    public function update(UpdateSellerStoreRequest $request): StoreResource
    {
        $seller = $this->sellerFor($request);
        $seller->update($request->validated());

        return new StoreResource($seller->refresh()->load('manufacturers'));
    }

    private function sellerFor(Request $request): Seller
    {
        $seller = Seller::query()
            ->with('manufacturers:id,name')
            ->where('user_id', $request->user()->id)
            ->first();

        abort_unless($seller, 403, 'A seller account is required.');

        return $seller;
    }
}
