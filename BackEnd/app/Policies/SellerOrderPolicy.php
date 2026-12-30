<?php

namespace App\Policies;

use App\Models\Seller;
use App\Models\SellerOrder;
use App\Models\User;

class SellerOrderPolicy
{
    public function viewAny(User $user): bool
    {
        return Seller::query()->where('user_id', $user->id)->exists();
    }

    public function view(User $user, SellerOrder $sellerOrder): bool
    {
        return Seller::query()
            ->where('user_id', $user->id)
            ->whereKey($sellerOrder->seller_id)
            ->exists();
    }

    public function updateStatus(User $user, SellerOrder $sellerOrder): bool
    {
        return $this->view($user, $sellerOrder);
    }
}
