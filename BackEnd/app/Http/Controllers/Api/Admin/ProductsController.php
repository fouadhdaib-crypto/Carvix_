<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Seller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use RuntimeException;
use Throwable;

class ProductsController extends Controller
{
    private const PAGE_SIZE = 8;

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'seller_id' => ['sometimes','integer','min:1'],
            'search' => ['sometimes', 'nullable', 'string', 'max:120'],
            'category' => ['sometimes', 'nullable', 'string', 'max:120'],
            'status' => ['sometimes', Rule::in(['all', 'pending', 'approved', 'rejected'])],
            'sort' => ['sometimes', Rule::in(['newest', 'price_asc', 'price_desc'])],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        $query = Product::query()->with($this->productRelations());
        $this->applyFilters($query, $filters);
        if (isset($filters['seller_id'])) $query->where('seller_id',$filters['seller_id']);

        $sort = $filters['sort'] ?? 'newest';
        if ($sort === 'price_asc') {
            $query->orderBy('price')->orderByDesc('created_at');
        } elseif ($sort === 'price_desc') {
            $query->orderByDesc('price')->orderByDesc('created_at');
        } else {
            $query->latest('created_at');
        }

        $products = $query->paginate($filters['per_page'] ?? self::PAGE_SIZE)->withQueryString();

        return response()->json([
            'data' => collect($products->items())->map(fn (Product $product): array => $this->productData($product))->all(),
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
            'counts' => $this->productCounts(),
        ]);
    }

    public function options(): JsonResponse
    {
        $sellers = Seller::query()
            ->where('approval_status', 'approved')
            ->where('is_active', true)
            ->orderBy('store_name')
            ->get(['id', 'store_name']);

        $categories = Product::query()
            ->whereNotNull('category')
            ->where('category', '<>', '')
            ->distinct()
            ->orderBy('category')
            ->pluck('category');

        return response()->json(['data' => ['sellers' => $sellers, 'categories' => $categories]]);
    }

    public function show(Product $product): JsonResponse
    {
        $product->load($this->productRelations());

        return response()->json(['data' => $this->productData($product)]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateProduct($request, creating: true);
        $images = $validated['images'] ?? [];
        unset($validated['images']);
        $this->ensureSellerCanReceiveProducts((int) $validated['seller_id']);

        $storedPaths = [];
        try {
            $product = DB::transaction(function () use ($validated, $images, &$storedPaths): Product {
                $product = Product::query()->create([
                    ...$validated,
                    'currency' => strtoupper($validated['currency'] ?? 'JOD'),
                    'status' => 'pending_review',
                    'is_active' => false,
                    'rejection_reason' => null,
                ]);
                $this->saveImages($product, $images, $storedPaths);

                return $product->load($this->productRelations());
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);
            throw $exception;
        }

        return response()->json([
            'message' => 'Product created and queued for review.',
            'data' => $this->productData($product),
        ], 201);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $this->validateProduct($request, creating: false, product: $product);
        $images = $validated['images'] ?? [];
        unset($validated['images']);
        if (isset($validated['seller_id'])) {
            $this->ensureSellerCanReceiveProducts((int) $validated['seller_id']);
        }

        $storedPaths = [];
        try {
            $product = DB::transaction(function () use ($product, $validated, $images, &$storedPaths): Product {
                $product->fill($validated);
                $product->save();
                $this->saveImages($product, $images, $storedPaths);

                return $product->fresh()->load($this->productRelations());
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);
            throw $exception;
        }

        return response()->json([
            'message' => 'Product updated successfully.',
            'data' => $this->productData($product),
        ]);
    }

    public function updateStatus(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'rejection_reason' => ['required_if:status,rejected', 'nullable', 'string', 'max:2000'],
        ]);

        $this->applyStatus($product, $validated['status'], $validated['rejection_reason'] ?? null);

        return response()->json([
            'message' => $validated['status'] === 'approved' ? 'Product approved successfully.' : 'Product rejected successfully.',
            'data' => $this->productData($product->fresh()->load($this->productRelations())),
        ]);
    }

    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_ids' => ['required', 'array', 'min:1', 'max:100'],
            'product_ids.*' => ['required', 'integer', 'distinct', 'exists:products,id'],
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'rejection_reason' => ['required_if:status,rejected', 'nullable', 'string', 'max:2000'],
        ]);

        $products = Product::query()->whereIn('id', $validated['product_ids'])->get();
        DB::transaction(function () use ($products, $validated): void {
            foreach ($products as $product) {
                $this->applyStatus($product, $validated['status'], $validated['rejection_reason'] ?? null);
            }
        });

        return response()->json([
            'message' => count($validated['product_ids']).' products updated successfully.',
            'data' => ['updated_count' => $products->count()],
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $this->deleteProducts(collect([$product]));

        return response()->json(['message' => 'Product deleted successfully.', 'data' => ['id' => $product->id]]);
    }

    public function bulkDestroy(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_ids' => ['required', 'array', 'min:1', 'max:100'],
            'product_ids.*' => ['required', 'integer', 'distinct', 'exists:products,id'],
        ]);
        $products = Product::query()->whereIn('id', $validated['product_ids'])->get();
        $count = $products->count();
        $this->deleteProducts($products);

        return response()->json(['message' => $count.' products deleted successfully.', 'data' => ['deleted_count' => $count]]);
    }

    private function validateProduct(Request $request, bool $creating, ?Product $product = null): array
    {
        $sellerId = $request->input('seller_id', $product?->seller_id);
        $uniqueSku = Rule::unique('products', 'sku')->where(fn ($query) => $query->where('seller_id', $sellerId));
        if ($product) {
            $uniqueSku->ignore($product->id);
        }

        return $request->validate([
            'seller_id' => [$creating ? 'required' : 'sometimes', 'integer', 'exists:sellers,id'],
            'name' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'category' => [$creating ? 'required' : 'sometimes', 'string', 'max:120'],
            'sku' => [$creating ? 'required' : 'sometimes', 'string', 'max:100', $uniqueSku],
            'manufacturer_id' => ['sometimes', 'nullable', 'integer', 'exists:manufacturers,id'],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'price' => [$creating ? 'required' : 'sometimes', 'numeric', 'min:0'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'stock_quantity' => [$creating ? 'required' : 'sometimes', 'integer', 'min:0'],
            'images' => ['sometimes', 'array', 'max:8'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp,avif', 'max:4096'],
        ]);
    }

    private function applyFilters(Builder $query, array $filters): void
    {
        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $nested) use ($search): void {
                $nested->where('products.name', 'like', '%'.$search.'%')
                    ->orWhere('products.sku', 'like', '%'.$search.'%')
                    ->orWhere('products.category', 'like', '%'.$search.'%')
                    ->orWhereHas('seller', fn (Builder $sellerQuery) => $sellerQuery->where('store_name', 'like', '%'.$search.'%'));
            });
        }

        if (! empty($filters['category'])) {
            $query->where('products.category', $filters['category']);
        }

        $status = $filters['status'] ?? 'all';
        if ($status === 'pending') {
            $query->whereIn('products.status', ['pending_review', 'draft']);
        } elseif ($status === 'approved') {
            $query->where('products.status', 'active');
        } elseif ($status === 'rejected') {
            $query->where('products.status', 'rejected');
        }
    }

    private function productCounts(): array
    {
        return [
            'all' => Product::query()->count(),
            'pending' => Product::query()->whereIn('status', ['pending_review', 'draft'])->count(),
            'approved' => Product::query()->where('status', 'active')->count(),
            'rejected' => Product::query()->where('status', 'rejected')->count(),
        ];
    }

    private function productRelations(): array
    {
        return ['seller:id,store_name', 'images', 'manufacturer:id,name'];
    }

    private function productData(Product $product): array
    {
        $images = $product->images->map(fn (ProductImage $image): array => [
            'id' => $image->id,
            'url' => $image->url,
            'image_path' => $image->image_path,
            'sort_order' => $image->sort_order,
        ])->values()->all();

        $imageUrl = $images[0]['url'] ?? null;
        if (! $imageUrl && $product->image_path) {
            $imageUrl = Storage::disk('public')->url($product->image_path);
        }

        return [
            'id' => $product->id,
            'seller_id' => $product->seller_id,
            'seller' => ['id' => $product->seller?->id, 'store_name' => $product->seller?->store_name],
            'manufacturer_id' => $product->manufacturer_id,
            'manufacturer' => $product->manufacturer ? ['id' => $product->manufacturer->id, 'name' => $product->manufacturer->name] : null,
            'name' => $product->name,
            'category' => $product->category,
            'sku' => $product->sku,
            'description' => $product->description,
            'image_url' => $imageUrl,
            'images' => $images,
            'price' => (float) $product->price,
            'currency' => $product->currency,
            'stock_quantity' => $product->stock_quantity,
            'status' => $product->status,
            'is_active' => $product->is_active,
            'rejection_reason' => $product->rejection_reason,
            'created_at' => $product->created_at?->toISOString(),
            'updated_at' => $product->updated_at?->toISOString(),
        ];
    }

    private function ensureSellerCanReceiveProducts(int $sellerId): void
    {
        $seller = Seller::query()->findOrFail($sellerId);
        abort_unless($seller->approval_status === 'approved' && $seller->is_active, 422, 'Choose an approved and active seller.');
    }

    private function applyStatus(Product $product, string $status, ?string $reason): void
    {
        if ($status === 'approved') {
            $product->status = 'active';
            $product->is_active = true;
            $product->rejection_reason = null;
        } else {
            $product->status = 'rejected';
            $product->is_active = false;
            $product->rejection_reason = $reason;
        }
        $product->save();
    }

    /** @param array<int, UploadedFile> $files
     *  @param array<int, string> $storedPaths
     */
    private function saveImages(Product $product, array $files, array &$storedPaths): void
    {
        $nextOrder = (int) $product->images()->max('sort_order') + 1;
        foreach ($files as $index => $file) {
            $extension = $file->guessExtension() ?: 'jpg';
            $path = $file->storeAs('products', Str::uuid().'.'.$extension, 'public');
            if (! is_string($path)) {
                throw new RuntimeException('Could not store the uploaded product image.');
            }
            $storedPaths[] = $path;
            $product->images()->create([
                'image_path' => $path,
                'sort_order' => $nextOrder + $index,
            ]);
            if (! $product->image_path) {
                $product->image_path = $path;
            }
        }
        if ($files !== []) {
            $product->save();
        }
    }

    private function deleteProducts(Collection $products): void
    {
        $products->load(['images', 'cartItems']);
        $paths = $products->flatMap(function (Product $product): array {
            $imagePaths = $product->images->pluck('image_path')->all();
            if ($product->image_path) {
                $imagePaths[] = $product->image_path;
            }
            return $imagePaths;
        })->unique()->values()->all();

        DB::transaction(function () use ($products): void {
            foreach ($products as $product) {
                $product->carVariants()->detach();
                $product->cartItems()->delete();
                $product->delete();
            }
        });

        Storage::disk('public')->delete($paths);
    }
}
