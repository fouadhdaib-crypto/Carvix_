<?php

namespace App\Http\Controllers\Api\Seller;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Seller\AnalyzeProductImageRequest;
use App\Http\Requests\Api\Seller\StoreProductRequest;
use App\Http\Requests\Api\Seller\UpdateProductRequest;
use App\Models\CarBrand;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Seller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use OpenApi\Attributes as OA;
use RuntimeException;
use Throwable;

class ProductController extends Controller
{
    #[OA\Get(path: '/api/seller/products', operationId: 'listSellerProducts', summary: 'List the signed-in seller products', tags: ['Seller products'], security: [['sanctum' => []]], responses: [new OA\Response(response: 200, description: 'Products list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Seller access required')])]
    public function index(Request $request): JsonResponse
    {
        $seller = $this->sellerFor($request);
        $products = $seller->products()
            ->with(['images', 'carVariants.carModel.brand'])
            ->latest()
            ->get();

        return response()->json(['data' => $products]);
    }

    #[OA\Get(path: '/api/seller/vehicle-options', operationId: 'getSellerVehicleOptions', summary: 'Get vehicle makes, models, and variants for product fitment', tags: ['Seller products'], security: [['sanctum' => []]], responses: [new OA\Response(response: 200, description: 'Vehicle options'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Seller access required')])]
    public function vehicleOptions(Request $request): JsonResponse
    {
        $seller = $this->sellerFor($request);

        $brands = CarBrand::query()
            ->with(['carModels.carVariants'])
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (CarBrand $brand): array => [
                'id' => $brand->id,
                'name' => $brand->name,
                'models' => $brand->carModels->map(fn ($model): array => [
                    'id' => $model->id,
                    'name' => $model->name,
                    'variants' => $model->carVariants->map(fn ($variant): array => [
                        'id' => $variant->id,
                        'label' => trim(implode(' · ', array_filter([
                            $variant->trim ? 'Trim: '.$variant->trim : null,
                            $variant->engine_code ? 'Engine: '.$variant->engine_code : null,
                            'Years: '.$variant->year_from.($variant->year_to ? '–'.$variant->year_to : '+'),
                            $variant->body_type,
                            $variant->drivetrain,
                            $variant->transmission,
                        ]))),
                        'year_from' => $variant->year_from,
                        'year_to' => $variant->year_to,
                        'engine_code' => $variant->engine_code,
                        'trim' => $variant->trim,
                        'body_type' => $variant->body_type,
                        'drivetrain' => $variant->drivetrain,
                        'transmission' => $variant->transmission,
                    ])->values(),
                ])->values(),
            ])->values();

        return response()->json([
            'data' => $brands,
            'manufacturers' => $seller->manufacturers()->orderBy('name')->get(['manufacturers.id', 'name']),
        ]);
    }

    #[OA\Post(
        path: '/api/seller/products/analyze-image',
        operationId: 'analyzeSellerProductImage',
        summary: 'Suggest product details from an image using local Ollama AI',
        description: 'Returns editable image suggestions from local Ollama and a price suggestion from matching active Carvix listings when available. An optional SKU takes precedence over the number read from the image. Nothing is saved until the seller submits the product form.',
        tags: ['Seller products'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\MediaType(mediaType: 'multipart/form-data', schema: new OA\Schema(
            type: 'object',
            required: ['image'],
            properties: [new OA\Property(property: 'image', type: 'string', format: 'binary'), new OA\Property(property: 'sku', type: 'string', maxLength: 100)]
        ))),
        responses: [
            new OA\Response(response: 200, description: 'AI suggestions returned'),
            new OA\Response(response: 401, description: 'Unauthenticated'),
            new OA\Response(response: 403, description: 'Active seller access required'),
            new OA\Response(response: 422, description: 'Invalid image'),
            new OA\Response(response: 502, description: 'Ollama could not analyze the image'),
            new OA\Response(response: 503, description: 'Ollama or the configured model is unavailable'),
        ]
    )]
    public function analyzeImage(AnalyzeProductImageRequest $request): JsonResponse
    {
        $this->sellerFor($request);

        $image = $request->file('image');
        $categories = [
            'Engine & Filters', 'Brakes', 'Suspension & Steering', 'Electrical & Lighting',
            'Transmission & Drivetrain', 'Cooling & Heating', 'Body & Exterior',
            'Interior & Accessories', 'Wheels & Tires', 'Exhaust & Emissions',
            'Fuel System', 'Tools & Equipment',
        ];
        $schema = [
            'type' => 'object',
            'additionalProperties' => false,
            'properties' => [
                'part_number' => ['type' => ['string', 'null']],
                'brand' => ['type' => ['string', 'null']],
                'product_name' => ['type' => ['string', 'null']],
                'category' => ['anyOf' => [
                    ['type' => 'string', 'enum' => $categories],
                    ['type' => 'null'],
                ]],
                'description' => ['type' => ['string', 'null']],
                'vehicle_make' => ['type' => ['string', 'null']],
                'vehicle_model' => ['type' => ['string', 'null']],
                'vehicle_evidence' => ['type' => ['string', 'null']],
                'estimated_price_low' => ['type' => ['number', 'null']],
                'estimated_price_high' => ['type' => ['number', 'null']],
                'confidence' => ['type' => 'string', 'enum' => ['high', 'medium', 'low']],
                'notes' => ['type' => 'array', 'items' => ['type' => 'string']],
            ],
            'required' => ['part_number', 'brand', 'product_name', 'category', 'description', 'vehicle_make', 'vehicle_model', 'vehicle_evidence', 'estimated_price_low', 'estimated_price_high', 'confidence', 'notes'],
        ];

        try {
            $response = Http::acceptJson()
                ->timeout(config('services.ollama.timeout', 300))
                ->post(rtrim(config('services.ollama.base_url'), '/').'/api/chat', [
                    'model' => config('services.ollama.model', 'qwen3.5:4b'),
                    'stream' => false,
                    'think' => false,
                    'format' => $schema,
                    'keep_alive' => '5m',
                    'options' => ['temperature' => 0, 'num_predict' => 1100],
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You help a car-parts seller draft a listing from a photo. Use a short generic product_name when the part type is recognizable. Describe only visible features, without performance claims. Extract part number and brand only from legible markings. Select one allowed category or null. For vehicle_make, suggest a possible car make only if supported by a visible car logo or engine marking. In vehicle_evidence quote the visible marking and explain that it does not establish fitment. Set vehicle_model only when a specific vehicle model is explicitly readable; otherwise null. Never infer a model, year, engine code or compatibility from a brand logo or marketing label such as TwinPower Turbo. Return null for unreadable details. If the part type is identifiable, provide a broad rough estimated price range in JOD for a new aftermarket part in Jordan, using general knowledge only. Assume a new aftermarket part, and avoid specific engine models or claims of market research. This is an unverified estimate without live market data. Return null for both prices if too uncertain or the part type is unclear. Never claim the estimate is a verified market price. Do not invent part numbers, stock or condition. The seller must verify all suggestions.',
                        ],
                        [
                            'role' => 'user',
                            'content' => 'Inspect this car part or package image and return draft listing suggestions. Allowed categories: '.implode(', ', $categories).'.',
                            'images' => [base64_encode($image->get())],
                        ],
                    ],
                ]);
        } catch (ConnectionException) {
            return response()->json([
                'message' => 'Ollama is not responding. Start the Ollama app on this computer and try again.',
            ], 503);
        }

        if (! $response->successful()) {
            $providerError = strtolower((string) $response->json('error', ''));
            if (str_contains($providerError, 'model') && str_contains($providerError, 'not found')) {
                return response()->json([
                    'message' => 'The configured Ollama model is not installed. Run: ollama pull '.config('services.ollama.model'),
                ], 503);
            }

            return response()->json(['message' => 'Ollama returned an error while analyzing the image.'], 502);
        }

        $suggestionText = trim((string) $response->json('message.content', ''));
        if ($suggestionText === '') {
            return response()->json([
                'message' => 'Ollama returned an empty answer. Try again. If it keeps happening, restart Ollama.',
            ], 502);
        }

        $suggestion = json_decode($suggestionText, true);
        if (! is_array($suggestion)) {
            $jsonStart = strpos($suggestionText, '{');
            $jsonEnd = strrpos($suggestionText, '}');
            if ($jsonStart !== false && $jsonEnd !== false && $jsonEnd > $jsonStart) {
                $suggestion = json_decode(substr($suggestionText, $jsonStart, $jsonEnd - $jsonStart + 1), true);
            }
        }
        if (! is_array($suggestion)) {
            return response()->json(['message' => 'Ollama returned a response that could not be read. Please try again.'], 502);
        }

        foreach (['part_number', 'brand', 'product_name', 'description', 'vehicle_make', 'vehicle_model', 'vehicle_evidence'] as $field) {
            if (isset($suggestion[$field]) && ! is_string($suggestion[$field])) {
                $suggestion[$field] = null;
            }
        }
        if (! in_array($suggestion['category'] ?? null, $categories, true)) {
            $suggestion['category'] = null;
        }
        if (! in_array($suggestion['confidence'] ?? null, ['high', 'medium', 'low'], true)) {
            $suggestion['confidence'] = 'low';
        }
        if (! is_array($suggestion['notes'] ?? null)) {
            $suggestion['notes'] = [];
        }

        $vehicleSuggestion = $this->matchSuggestedVehicle(
            $suggestion['vehicle_make'] ?? null,
            $suggestion['vehicle_model'] ?? null,
        );
        $priceSuggestion = $this->suggestCatalogPrice($request->input('sku') ?: ($suggestion['part_number'] ?? null), $suggestion);
        if (! $priceSuggestion) {
            $priceSuggestion = $this->roughAiPrice($suggestion);
        }

        return response()->json([
            'data' => [
                'suggestion' => $suggestion,
                'vehicle_suggestion' => $vehicleSuggestion,
                'price_suggestion' => $priceSuggestion,
                'review_required' => true,
            ],
            'message' => 'AI suggestions are ready. Review them before submitting the product.',
        ]);
    }

    private function roughAiPrice(array $suggestion): ?array
    {
        $low = $suggestion['estimated_price_low'] ?? null;
        $high = $suggestion['estimated_price_high'] ?? null;
        if (empty($suggestion['product_name']) || empty($suggestion['category']) ||
            ! is_numeric($low) || ! is_numeric($high) || $low <= 0 || $high < $low || $high > 1000000) {
            return null;
        }

        return [
            'price' => round(((float) $low + (float) $high) / 2, 3),
            'currency' => 'JOD',
            'min' => (float) $low,
            'max' => (float) $high,
            'sample_count' => 0,
            'basis' => 'Unverified AI estimate for a new aftermarket part',
            'assumption' => 'Assumes a new aftermarket part. Exact model and condition are unverified.',
        ];
    }

    private function suggestCatalogPrice(?string $sku, array $suggestion): ?array
    {
        $query = Product::query()
            ->where('status', 'active')
            ->where('is_active', true)
            ->where('price', '>', 0)
            ->whereIn('currency', ['JOD', 'USD']);

        $brand = trim($suggestion['brand'] ?? '');
        if ($brand !== '') {
            $query->whereHas('manufacturer', fn ($q) => $q->whereRaw('LOWER(name) = ?', [strtolower($brand)]));
        }

        if ($sku && trim($sku) !== '') {
            $query->whereRaw('LOWER(sku) = ?', [strtolower(trim($sku))]);
            $basis = 'Matching part number';
        } elseif ($brand !== '' && ! empty($suggestion['product_name']) && ! empty($suggestion['category'])) {
            $query->whereRaw('LOWER(name) = ?', [strtolower(trim($suggestion['product_name']))])
                ->where('category', $suggestion['category']);
            $basis = 'Matching brand, name and category';
        } else {
            return null;
        }

        $prices = $query->latest('id')->limit(200)->get(['price', 'currency'])->groupBy('currency');
        if ($prices->isEmpty()) {
            return null;
        }

        $currency = $prices->has('JOD') ? 'JOD' : $prices->keys()->first();
        $values = $prices->get($currency)->pluck('price')->map(fn ($price) => (float) $price);

        return [
            'price' => round($values->median(), 3),
            'currency' => $currency,
            'min' => $values->min(),
            'max' => $values->max(),
            'sample_count' => $values->count(),
            'basis' => $basis,
        ];
    }

    private function matchSuggestedVehicle(?string $make, ?string $model): ?array
    {
        if (! $make) {
            return null;
        }

        $brand = CarBrand::query()->whereRaw('LOWER(name) = ?', [strtolower(trim($make))])->first();
        if (! $brand && in_array(strtolower(trim($make)), ['mercedes', 'mercedes-benz'], true)) {
            $brand = CarBrand::query()->whereRaw('LOWER(name) = ?', ['mercedes-benz'])->first();
        }
        if (! $brand) {
            return null;
        }

        $matchedModel = $model
            ? $brand->carModels()->whereRaw('LOWER(name) = ?', [strtolower(trim($model))])->first()
            : null;

        return [
            'make_id' => $brand->id,
            'make_name' => $brand->name,
            'model_id' => $matchedModel?->id,
            'model_name' => $matchedModel?->name,
        ];
    }

    #[OA\Post(
        path: '/api/seller/products',
        operationId: 'createSellerProduct',
        summary: 'Create a product and upload its images',
        description: 'The manufacturer must exist and be assigned to the authenticated seller.',
        tags: ['Seller products'],
        security: [['sanctum' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\MediaType(mediaType: 'multipart/form-data', schema: new OA\Schema(
            type: 'object',
            required: ['name', 'category', 'sku', 'manufacturer_id', 'price', 'stock_quantity', 'variant_ids', 'images'],
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255),
                new OA\Property(property: 'category', type: 'string', maxLength: 120),
                new OA\Property(property: 'sku', type: 'string', maxLength: 100),
                new OA\Property(property: 'manufacturer_id', type: 'integer', example: 7),
                new OA\Property(property: 'description', type: 'string', nullable: true, maxLength: 5000),
                new OA\Property(property: 'price', type: 'number', minimum: 0),
                new OA\Property(property: 'currency', type: 'string', minLength: 3, maxLength: 3, example: 'JOD'),
                new OA\Property(property: 'stock_quantity', type: 'integer', minimum: 0),
                new OA\Property(property: 'variant_ids', type: 'array', items: new OA\Items(type: 'integer')),
                new OA\Property(property: 'images', type: 'array', items: new OA\Items(type: 'string', format: 'binary')),
            ]
        ))),
        responses: [new OA\Response(response: 201, description: 'Product submitted for review'), new OA\Response(response: 422, description: 'Validation failed; manufacturer is invalid or not assigned to this seller'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Seller access required')]
    )]
    public function store(StoreProductRequest $request): JsonResponse
    {
        $seller = $request->seller();
        $validated = $request->validated();
        $images = $validated['images'];
        $variantIds = $validated['variant_ids'];
        unset($validated['images'], $validated['variant_ids'], $validated['replace_fitment'], $validated['remove_image_ids']);
        $storedPaths = [];

        try {
            $product = DB::transaction(function () use ($seller, $validated, $images, $variantIds, &$storedPaths): Product {
                $product = $seller->products()->create([
                    ...$validated,
                    'currency' => strtoupper($validated['currency'] ?? 'JOD'),
                    'status' => 'pending_review',
                    'is_active' => false,
                ]);

                $product->carVariants()->sync($variantIds);

                $this->saveImages($product, $images, $storedPaths);

                return $this->loadProduct($product);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);
            throw $exception;
        }

        return response()->json([
            'message' => 'Product submitted and marked for review.',
            'data' => $product,
        ], 201);
    }

    #[OA\Get(path: '/api/seller/products/{product}', operationId: 'getSellerProduct', summary: 'Get one owned product', tags: ['Seller products'], security: [['sanctum' => []]], parameters: [new OA\Parameter(name: 'product', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Product details'), new OA\Response(response: 404, description: 'Product not found')])]
    public function show(Request $request, Product $product): JsonResponse
    {
        $seller = $this->sellerFor($request);
        $this->ensureOwnedBy($product, $seller);

        return response()->json(['data' => $this->loadProduct($product)]);
    }

    #[OA\Put(
        path: '/api/seller/products/{product}',
        operationId: 'updateSellerProduct',
        summary: 'Update an owned product and its images',
        description: 'If manufacturer_id is supplied, it must be assigned to the authenticated seller. Legacy products without a manufacturer may remain without one if the field is omitted.',
        tags: ['Seller products'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'product', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(required: true, content: new OA\MediaType(mediaType: 'multipart/form-data', schema: new OA\Schema(
            type: 'object',
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255),
                new OA\Property(property: 'category', type: 'string', maxLength: 120),
                new OA\Property(property: 'sku', type: 'string', maxLength: 100),
                new OA\Property(property: 'manufacturer_id', type: 'integer', example: 7),
                new OA\Property(property: 'description', type: 'string', nullable: true, maxLength: 5000),
                new OA\Property(property: 'price', type: 'number', minimum: 0),
                new OA\Property(property: 'currency', type: 'string', minLength: 3, maxLength: 3),
                new OA\Property(property: 'stock_quantity', type: 'integer', minimum: 0),
                new OA\Property(property: 'variant_ids', type: 'array', items: new OA\Items(type: 'integer')),
                new OA\Property(property: 'replace_fitment', type: 'boolean'),
                new OA\Property(property: 'images', type: 'array', items: new OA\Items(type: 'string', format: 'binary')),
                new OA\Property(property: 'remove_image_ids', type: 'array', items: new OA\Items(type: 'integer')),
            ]
        ))),
        responses: [new OA\Response(response: 200, description: 'Product updated and queued for review'), new OA\Response(response: 422, description: 'Validation failed; manufacturer is invalid or not assigned to this seller'), new OA\Response(response: 404, description: 'Product not found')]
    )]
    #[OA\Patch(
        path: '/api/seller/products/{product}',
        operationId: 'patchSellerProduct',
        summary: 'Partially update an owned product',
        description: 'If manufacturer_id is supplied, it must be assigned to the authenticated seller. Legacy products without a manufacturer may remain without one if the field is omitted.',
        tags: ['Seller products'],
        security: [['sanctum' => []]],
        parameters: [new OA\Parameter(name: 'product', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(required: true, content: new OA\MediaType(mediaType: 'multipart/form-data', schema: new OA\Schema(
            type: 'object',
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255),
                new OA\Property(property: 'category', type: 'string', maxLength: 120),
                new OA\Property(property: 'sku', type: 'string', maxLength: 100),
                new OA\Property(property: 'manufacturer_id', type: 'integer', example: 7),
                new OA\Property(property: 'description', type: 'string', nullable: true, maxLength: 5000),
                new OA\Property(property: 'price', type: 'number', minimum: 0),
                new OA\Property(property: 'currency', type: 'string', minLength: 3, maxLength: 3),
                new OA\Property(property: 'stock_quantity', type: 'integer', minimum: 0),
                new OA\Property(property: 'variant_ids', type: 'array', items: new OA\Items(type: 'integer')),
                new OA\Property(property: 'replace_fitment', type: 'boolean'),
                new OA\Property(property: 'images', type: 'array', items: new OA\Items(type: 'string', format: 'binary')),
                new OA\Property(property: 'remove_image_ids', type: 'array', items: new OA\Items(type: 'integer')),
            ]
        ))),
        responses: [new OA\Response(response: 200, description: 'Product updated and queued for review'), new OA\Response(response: 422, description: 'Validation failed; manufacturer is invalid or not assigned to this seller'), new OA\Response(response: 404, description: 'Product not found')]
    )]
    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $seller = $request->seller();
        $this->ensureOwnedBy($product, $seller);
        $validated = $request->validated();
        $images = $validated['images'] ?? [];
        $variantIds = array_key_exists('replace_fitment', $validated)
            ? ($validated['variant_ids'] ?? [])
            : ($validated['variant_ids'] ?? null);
        $removeImageIds = $validated['remove_image_ids'] ?? [];
        unset($validated['images'], $validated['variant_ids'], $validated['remove_image_ids'], $validated['replace_fitment']);
        $storedPaths = [];
        $removedPaths = [];

        try {
            $updated = DB::transaction(function () use ($product, $validated, $images, $variantIds, $removeImageIds, &$storedPaths, &$removedPaths): Product {
                if ($removeImageIds !== []) {
                    $imagesToRemove = $product->images()->whereIn('id', $removeImageIds)->get();
                    $removedPaths = $imagesToRemove->pluck('image_path')->all();
                    $product->images()->whereIn('id', $removeImageIds)->delete();
                }

                $product->fill($validated);
                $product->status = 'pending_review';
                $product->is_active = false;
                $product->save();

                if ($variantIds !== null) {
                    $product->carVariants()->sync($variantIds);
                }

                $this->saveImages($product, $images, $storedPaths);
                $product->image_path = $product->images()->value('image_path');
                $product->save();

                return $this->loadProduct($product);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);
            throw $exception;
        }

        Storage::disk('public')->delete($removedPaths);

        return response()->json([
            'message' => 'Product updated and marked for review.',
            'data' => $updated,
        ]);
    }

    #[OA\Delete(path: '/api/seller/products/{product}', operationId: 'deleteSellerProduct', summary: 'Delete an owned product and its images', tags: ['Seller products'], security: [['sanctum' => []]], parameters: [new OA\Parameter(name: 'product', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Product deleted'), new OA\Response(response: 404, description: 'Product not found')])]
    public function destroy(Request $request, Product $product): JsonResponse
    {
        $seller = $this->sellerFor($request);
        $this->ensureOwnedBy($product, $seller);
        $paths = $product->images()->pluck('image_path')->all();
        if ($product->image_path) {
            $paths[] = $product->image_path;
        }

        DB::transaction(function () use ($product): void {
            $product->carVariants()->detach();
            $product->cartItems()->delete();
            $product->delete();
        });

        Storage::disk('public')->delete(array_unique($paths));

        return response()->json(['message' => 'Product deleted successfully.']);
    }

    #[OA\Delete(path: '/api/seller/products/{product}/images/{image}', operationId: 'deleteSellerProductImage', summary: 'Remove one image from an owned product', tags: ['Seller products'], security: [['sanctum' => []]], parameters: [new OA\Parameter(name: 'product', in: 'path', required: true, schema: new OA\Schema(type: 'integer')), new OA\Parameter(name: 'image', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Image removed'), new OA\Response(response: 404, description: 'Product or image not found')])]
    public function removeImage(Request $request, Product $product, ProductImage $image): JsonResponse
    {
        $seller = $this->sellerFor($request);
        $this->ensureOwnedBy($product, $seller);
        abort_unless($image->product_id === $product->id, 404);

        $path = $image->image_path;
        DB::transaction(function () use ($product, $image): void {
            $image->delete();
            $product->image_path = $product->images()->value('image_path');
            $product->save();
        });
        Storage::disk('public')->delete($path);

        return response()->json(['message' => 'Product image removed.']);
    }

    private function sellerFor(Request $request): Seller
    {
        $user = $request->user();
        $seller = Seller::query()->firstOrCreate(
            ['user_id' => $user->id],
            [
                'store_name' => Str::limit(trim($user->name).' Store', 150, ''),
                'approval_status' => 'pending',
            ]
        );

        abort_unless($seller->is_active, 403, 'This seller account is inactive.');

        return $seller;
    }

    private function ensureOwnedBy(Product $product, Seller $seller): void
    {
        abort_unless($product->seller_id === $seller->id, 404);
    }

    /** @param array<int, UploadedFile> $files
     *  @param array<int, string> $storedPaths
     */
    private function saveImages(Product $product, array $files, array &$storedPaths): void
    {
        $nextOrder = (int) $product->images()->max('sort_order') + 1;

        foreach ($files as $index => $file) {
            $extension = $file->guessExtension() ?: 'bin';
            $path = $file->storeAs('products', Str::uuid().'.'.$extension, 'public');
            if (! is_string($path)) {
                throw new RuntimeException('Could not store the uploaded product image.');
            }

            $storedPaths[] = $path;
            $product->images()->create([
                'image_path' => $path,
                'sort_order' => $nextOrder + $index,
            ]);
        }

        $product->image_path = $product->images()->value('image_path');
        $product->save();
    }

    private function loadProduct(Product $product): Product
    {
        return $product->load(['images', 'carVariants.carModel.brand']);
    }
}
