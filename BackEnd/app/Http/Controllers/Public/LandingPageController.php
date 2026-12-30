<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\CarBrand;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\View\View;

class LandingPageController extends Controller
{
    public function index(Request $request): View
    {
        $search = trim((string) $request->query('search', ''));
        $category = trim((string) $request->query('category', ''));
        $variantId = $request->integer('variant_id') ?: null;

        $products = Product::query()
            ->where('status', 'active')
            ->where('is_active', true)
            ->whereHas('seller', fn ($seller) => $seller->where('is_active', true))
            ->with(['images', 'carVariants.carModel.brand', 'seller'])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhere('sku', 'like', '%'.$search.'%')
                        ->orWhere('category', 'like', '%'.$search.'%');
                });
            })
            ->when($category !== '', fn ($query) => $query->where('category', $category))
            ->when($variantId, fn ($query) => $query->whereHas('carVariants', fn ($variants) => $variants->whereKey($variantId)))
            ->latest()
            ->take(8)
            ->get();

        $brands = CarBrand::query()
            ->with(['carModels.carVariants'])
            ->orderBy('name')
            ->get(['id', 'name']);

        $vehicleOptions = $brands->map(function (CarBrand $brand): array {
            return [
                'id' => $brand->id,
                'name' => $brand->name,
                'models' => $brand->carModels->map(function ($model): array {
                    return [
                        'id' => $model->id,
                        'name' => $model->name,
                        'variants' => $model->carVariants->map(function ($variant): array {
                            $yearRange = $variant->year_from.($variant->year_to ? '–'.$variant->year_to : '+');
                            $label = collect([$variant->trim, $variant->engine_code, $yearRange])
                                ->filter()
                                ->implode(' · ');

                            return ['id' => $variant->id, 'label' => $label];
                        })->values(),
                    ];
                })->values(),
            ];
        })->values();

        $categories = Product::query()
            ->where('status', 'active')
            ->where('is_active', true)
            ->whereHas('seller', fn ($seller) => $seller->where('is_active', true))
            ->whereNotNull('category')
            ->where('category', '<>', '')
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return view('public.landing', compact('products', 'brands', 'categories', 'search', 'category', 'variantId', 'vehicleOptions'));
    }
}
