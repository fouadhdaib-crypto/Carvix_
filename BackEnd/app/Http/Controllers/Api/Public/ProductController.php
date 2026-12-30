<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Support\PartSearchDictionary;
use App\Support\ProductPartGroups;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use OpenApi\Attributes as OA;

class ProductController extends Controller
{
    #[OA\Get(
        path: '/api/products',
        operationId: 'listPublicProducts',
        summary: 'List active products available in the marketplace',
        description: 'Only products with status active and is_active true are returned. Seller account data is limited to public store information.',
        tags: ['Public products'],
        parameters: [
            new OA\Parameter(name: 'vehicle_id', in: 'query', description: 'Verified matches for the signed-in customer’s active garage car.', schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string', maxLength: 100), description: 'Search by product name, SKU, or category.'),
            new OA\Parameter(name: 'category', in: 'query', required: false, schema: new OA\Schema(type: 'string', maxLength: 120)),
            new OA\Parameter(name: 'manufacturer_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'part_terms', in: 'query', required: false, schema: new OA\Schema(type: 'string', maxLength: 100), description: 'Keywords for Smart Search.'),
            new OA\Parameter(name: 'part_key', in: 'query', required: false, schema: new OA\Schema(type: 'string'), description: 'Known bilingual part category key.'),
            new OA\Parameter(name: 'vehicle_make', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'part_group', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'vehicle_brand_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'vehicle_model_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'vehicle_year', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1886)),
            new OA\Parameter(name: 'page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'per_page', in: 'query', required: false, schema: new OA\Schema(type: 'integer', minimum: 1, maximum: 50, default: 8)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Active products', content: new OA\JsonContent(ref: '#/components/schemas/PublicProductCollection')),
            new OA\Response(response: 422, description: 'Invalid filters', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function index(Request $request): JsonResponse
    {
        $filters = $this->validateFilters($request);
        $activeVariant = null;
        if (isset($filters['vehicle_id']) || !empty($filters['shop'])) {
            $user = $request->user('sanctum');
            $car = $user?->userCars()->where('is_active', true)->with('carVariant')->first();
            $variant = $car?->carVariant;
            if ($variant && $car->year && $car->year >= $variant->year_from
                && (!$variant->year_to || $car->year <= $variant->year_to)) {
                $activeVariant = $variant->id;
            }
            if (isset($filters['vehicle_id'])) {
                abort_unless($user, 401);
                abort_unless($car && $car->id === (int) $filters['vehicle_id'], 404);
                abort_unless($activeVariant, 422, 'Check the active car and year in your garage.');
                $filters['verified_variant'] = $activeVariant;
            }
        }
        $products = $this->getActiveProducts($filters);

        $badgeVariant = $filters['verified_variant'] ?? $filters['variant_id'] ?? $activeVariant;
        if ($badgeVariant) {
            foreach ($products as $product) {
                $variant = $product->carVariants->firstWhere('id', $badgeVariant);
                if ($variant && str_starts_with($product->sku ?? '', 'DEMO-')) {
                    $product->fitment = 'demo';
                } elseif ($variant && $variant->pivot->is_verified) {
                    $product->fitment = 'verified';
                }
            }
        }

        $extra = [];
        if (! empty($filters['shop'])) {
            // Detail navigation only needs IDs, not every product and image.
            $matches = $this->activeProductsQuery();
            $this->applyFilters($matches, $filters);
            $this->sortProducts($matches, $filters);
            $extra['ids'] = $matches->pluck('id');
            $extra['options'] = $this->filterOptions($filters);
            $extra['vehicle_counts'] = $this->vehicleCounts($filters);
        }

        return $this->productListResponse($products, $extra)->header('Cache-Control', 'private, no-store');
    }

    #[OA\Get(
        path: '/api/products/{product}',
        operationId: 'showPublicProduct',
        summary: 'Get one active product by its numeric ID',
        tags: ['Public products'],
        parameters: [new OA\Parameter(name: 'product', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 24))],
        responses: [
            new OA\Response(response: 200, description: 'Active product details', content: new OA\JsonContent(ref: '#/components/schemas/PublicProductResponse')),
            new OA\Response(response: 404, description: 'Product not found or inactive', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function show(Product $product): JsonResponse
    {
        if ($product->status !== 'active' || $product->is_active !== true || !$product->seller?->is_active) {
            abort(404);
        }

        $product->load($this->productRelations());

        return response()->json(['data' => $product]);
    }

    /** @return array<string, mixed> */
    private function validateFilters(Request $request): array
    {
        $rules = [
            'subcategory' => ['sometimes', 'string', 'max:120'],
            'position_axle' => ['sometimes', 'in:front,rear'],
            'position_side' => ['sometimes', 'in:left,right'],
            'part_type' => ['sometimes', 'in:oem,aftermarket'],
            'condition' => ['sometimes', 'in:new,used'],
            'sort' => ['sometimes', 'in:all,low,high'],
            'stock' => ['sometimes', 'boolean'],
            'vehicle_id' => ['sometimes', 'integer', 'min:1'],
            'shop' => ['sometimes', 'boolean'],
            'min_price' => ['sometimes', 'numeric', 'min:0', 'max:999999999'],
            'max_price' => ['sometimes', 'numeric', 'min:0', 'max:999999999',
                ...($request->filled('min_price') ? ['gte:min_price'] : [])],
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
            'manufacturer_id' => ['sometimes', 'integer', 'min:1', 'exists:manufacturers,id'],
            'part_terms' => ['sometimes', 'nullable', 'string', 'max:100'],
            'part_key' => ['sometimes', 'string', \Illuminate\Validation\Rule::in(array_keys(PartSearchDictionary::CATALOG_ALIASES))],
            'vehicle_make' => ['sometimes', 'string', 'max:100', 'exists:car_brands,name'],
            'part_group' => ['sometimes', 'string', \Illuminate\Validation\Rule::in(array_keys(ProductPartGroups::KEYWORDS))],
            'vehicle_brand_id' => ['required_with:variant_id', 'integer', 'exists:car_brands,id'],
            'vehicle_model_id' => ['required_with:variant_id', 'integer', 'exists:car_models,id'],
            'variant_id' => ['sometimes', 'integer', 'exists:car_variants,id'],
            'vehicle_year' => ['required_with:variant_id', 'integer', 'min:1886', 'max:'.(now()->year + 1)],
            'page' => ['sometimes', 'integer', 'min:1', 'max:1000000'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ];

        // Keep existing single-value links valid and validate each checkbox.
        foreach (['category', 'subcategory', 'position_axle', 'position_side', 'part_type', 'condition', 'manufacturer_id'] as $field) {
            if (is_array($request->input($field))) {
                $rules[$field.'.*'] = $rules[$field];
                $rules[$field] = ['array', 'max:100'];
            }
        }

        return $request->validate($rules);
    }

    private function getActiveProducts(array $filters): LengthAwarePaginator
    {
        $query = $this->activeProductsQuery();
        $this->applyFilters($query, $filters);

        $perPage = 8;
        if (array_key_exists('per_page', $filters)) {
            $perPage = (int) $filters['per_page'];
        }

        $this->sortProducts($query, $filters);

        return $query->paginate($perPage)->withQueryString();
    }

    private function sortProducts(Builder $query, array $filters): void
    {
        $sort = $filters['sort'] ?? 'all';
        if ($sort === 'low') {
            $query->orderBy('price');
        } elseif ($sort === 'high') {
            $query->orderByDesc('price');
        } else {
            $query->latest();
        }
        // Break ties so a product cannot move between pages.
        $query->orderByDesc('id');
    }

    private function activeProductsQuery(): Builder
    {
        return Product::query()
            ->where('status', 'active')
            ->where('is_active', true)
            ->whereHas('seller', fn ($seller) => $seller->where('is_active', true))
            ->with($this->productRelations());
    }

    /** @return array<int, string> */
    private function productRelations(): array
    {
        return [
            'images',
            'manufacturer:id,name',
            'seller:id,store_name',
            'carVariants:id,model_id,trim,year_from,year_to,body_type,drivetrain,engine_code,transmission',
            'carVariants.carModel:id,brand_id,name',
            'carVariants.carModel.brand:id,name',
        ];
    }

    private function applyFilters(Builder $query, array $filters): void
    {
        // Apply the same restriction to results, pagination, and filter counts.
        if (isset($filters['verified_variant'])) {
            $query->where('sku', 'not like', 'DEMO-%')
                ->whereHas('carVariants', function (Builder $variants) use ($filters) {
                    $variants->where('car_variants.id', $filters['verified_variant'])
                        ->where('product_fitments.is_verified', true);
                });
        }
        if (! empty($filters['vehicle_make'])) {
            $make = $filters['vehicle_make'];
            $query->whereHas('carVariants.carModel.brand', fn (Builder $brands) => $brands->where('name', $make));
        }
        if (! empty($filters['part_group'])) {
            $keywords = ProductPartGroups::KEYWORDS[$filters['part_group']];
            $query->where(function (Builder $parts) use ($keywords): void {
                foreach ($keywords as $keyword) {
                    $like = '%'.mb_strtolower($keyword).'%';
                    $parts->orWhereRaw('LOWER(name) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(category) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(description) LIKE ?', [$like]);
                }
            });
        }
        if (! empty($filters['part_key'])) {
            $aliases = PartSearchDictionary::CATALOG_ALIASES[$filters['part_key']];
            $query->where(function (Builder $parts) use ($aliases): void {
                foreach ($aliases as $alias) {
                    $like = '%'.mb_strtolower($alias).'%';
                    $parts->orWhereRaw('LOWER(name) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(sku) LIKE ?', [$like])
                        ->orWhereRaw('LOWER(description) LIKE ?', [$like]);
                }
            });
        } elseif (! empty($filters['part_terms'])) {
            $terms = preg_split('/\s+/u', trim($filters['part_terms']), -1, PREG_SPLIT_NO_EMPTY);
            foreach (array_slice($terms, 0, 8) as $term) {
                // Matching singular stems also finds "brake pad" in "brake pads".
                $term = preg_replace('/^(pad|filter|rotor|disc|plug|shock|wheel|tire|tyre|brake)s$/i', '$1', $term);
                $query->where(function (Builder $parts) use ($term): void {
                    $like = '%'.addcslashes($term, '%_\\').'%';
                    $parts->where('name', 'like', $like)
                        ->orWhere('sku', 'like', $like)
                        ->orWhere('category', 'like', $like)
                        ->orWhere('description', 'like', $like);
                });
            }
        }

        if (! empty($filters['vehicle_brand_id']) || ! empty($filters['vehicle_model_id']) || ! empty($filters['vehicle_year'])) {
            $query->whereHas('carVariants', function (Builder $variants) use ($filters): void {
                if (isset($filters['variant_id'])) {
                    $variants->where('car_variants.id', $filters['variant_id']);
                }
                if (! empty($filters['vehicle_brand_id'])) {
                    $variants->whereHas('carModel', fn (Builder $models) => $models->where('brand_id', $filters['vehicle_brand_id']));
                }
                if (! empty($filters['vehicle_model_id'])) {
                    $variants->where('model_id', $filters['vehicle_model_id']);
                }
                if (! empty($filters['vehicle_year'])) {
                    $year = $filters['vehicle_year'];
                    $variants->where('year_from', '<=', $year)
                        ->where(fn (Builder $years) => $years->whereNull('year_to')->orWhere('year_to', '>=', $year));
                }
            });
        }

        if (array_key_exists('search', $filters) && $filters['search'] !== null && $filters['search'] !== '') {
            $this->applySearchFilter($query, $filters['search']);
        }

        foreach (['category', 'subcategory', 'position_axle', 'position_side', 'part_type', 'condition', 'manufacturer_id'] as $field) {
            if (isset($filters[$field]) && $filters[$field] !== '') {
                $query->whereIn($field, (array) $filters[$field]);
            }
        }
        if (! empty($filters['stock'])) {
            $query->where('stock_quantity', '>', 0);
        }
        if (isset($filters['min_price']) || isset($filters['max_price'])) {
            $query->where('currency', 'JOD');
        }
        if (isset($filters['min_price'])) {
            $query->where('price', '>=', $filters['min_price']);
        }
        if (isset($filters['max_price'])) {
            $query->where('price', '<=', $filters['max_price']);
        }


    }

    private function applySearchFilter(Builder $query, string $search): void
    {
        $query->where(function (Builder $searchQuery) use ($search): void {
            $searchQuery->where('name', 'like', '%'.$search.'%')
                ->orWhere('sku', 'like', '%'.$search.'%')
                ->orWhere('category', 'like', '%'.$search.'%')
                ->orWhere('oem_number', 'like', '%'.$search.'%');
        });
    }

    private function vehicleCounts(array $filters): array
    {
        // Keep product filters but count each vehicle choice before its dependent fields.
        $other = $filters;
        unset($other['vehicle_brand_id'], $other['vehicle_model_id'], $other['vehicle_year'], $other['variant_id']);
        $products = $this->activeProductsQuery();
        $this->applyFilters($products, $other);
        $rows = \Illuminate\Support\Facades\DB::table('product_fitments as f')
            ->join('car_variants as v', 'v.id', '=', 'f.variant_id')
            ->join('car_models as m', 'm.id', '=', 'v.model_id')
            ->whereIn('f.product_id', $products->select('id'))
            ->select('f.product_id', 'm.brand_id', 'v.model_id', 'v.year_from', 'v.year_to', 'f.variant_id')
            ->get();

        $groups = ['makes' => [], 'models' => [], 'years' => [], 'variants' => []];
        foreach ($rows as $row) {
            // A product fitting two trims counts once for the model and year.
            $id = $row->product_id;
            $groups['makes'][$row->brand_id][$id] = true;
            if ($row->brand_id != ($filters['vehicle_brand_id'] ?? null)) {
                continue;
            }
            $groups['models'][$row->model_id][$id] = true;
            if ($row->model_id != ($filters['vehicle_model_id'] ?? null)) {
                continue;
            }
            $end = $row->year_to ?? now()->year + 1;
            for ($year = $row->year_from; $year <= $end; $year++) {
                $groups['years'][$year][$id] = true;
                if ($year == ($filters['vehicle_year'] ?? null)) {
                    $groups['variants'][$row->variant_id][$id] = true;
                }
            }
        }
        foreach ($groups as $name => $values) {
            $groups[$name] = array_map('count', $values);
        }

        return $groups;
    }

    private function filterOptions(array $filters): array
    {
        $options = [];
        $fields = ['category', 'subcategory', 'manufacturer_id', 'position_axle', 'position_side', 'part_type', 'condition'];
        $fixed = [
            'position_axle' => ['front', 'rear'],
            'position_side' => ['left', 'right'],
            'part_type' => ['oem', 'aftermarket'],
            'condition' => ['new', 'used'],
        ];
        $brands = \App\Models\Manufacturer::orderBy('name')->pluck('name', 'id');
        foreach ($fields as $field) {
            $values = $fixed[$field] ?? null;
            if ($field === 'manufacturer_id') {
                $values = $brands->keys();
            } elseif ($values === null) {
                $values = $this->activeProductsQuery()->whereNotNull($field)
                    ->distinct()->orderBy($field)->pluck($field);
            }
            // Count alternatives with every other filter still applied.
            $other = $filters;
            unset($other[$field]);

            $query = $this->activeProductsQuery();
            $this->applyFilters($query, $other);
            $counts = $query->select($field)->selectRaw('COUNT(*) as total')
                ->groupBy($field)->pluck('total', $field);

            $options[$field] = [];
            foreach ($values as $value) {
                $label = $field === 'manufacturer_id' ? $brands[$value] : ucfirst($value);
                if ($value === 'oem') {
                    $label = 'OEM';
                }
                $options[$field][] = ['value' => $value, 'label' => $label, 'count' => (int) ($counts[$value] ?? 0)];
            }
        }

        $filters['stock'] = true;
        $query = $this->activeProductsQuery();
        $this->applyFilters($query, $filters);
        $options['stock_count'] = $query->count();

        return $options;
    }

    private function productListResponse(LengthAwarePaginator $products, array $extra): JsonResponse
    {
        return response()->json([
            'data' => $products->items(),
            ...$extra,
            'links' => [
                'first' => $products->url(1),
                'last' => $products->url($products->lastPage()),
                'prev' => $products->previousPageUrl(),
                'next' => $products->nextPageUrl(),
            ],
            'meta' => [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ],
        ]);
    }
}
