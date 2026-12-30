<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'Carvix API',
    version: '1.0.0',
    description: 'API documentation for the Carvix car-parts marketplace.'
)]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Sanctum token'
)]
#[OA\SecurityScheme(
    securityScheme: 'laravelSession',
    type: 'apiKey',
    in: 'cookie',
    name: 'laravel_session'
)]
#[OA\SecurityScheme(
    securityScheme: 'csrfToken',
    type: 'apiKey',
    in: 'header',
    name: 'X-XSRF-TOKEN'
)]
#[OA\Schema(
    schema: 'SellerOrderItem',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 81),
        new OA\Property(property: 'product_id', type: 'integer', nullable: true, example: 24),
        new OA\Property(property: 'product_name', type: 'string', example: 'Ceramic Brake Pads'),
        new OA\Property(property: 'sku', type: 'string', example: 'BP-2041'),
        new OA\Property(property: 'unit_price', type: 'string', example: '42.500'),
        new OA\Property(property: 'quantity', type: 'integer', example: 2),
        new OA\Property(property: 'line_total', type: 'string', example: '85.000'),
    ]
)]
#[OA\Schema(
    schema: 'SellerOrder',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 310),
        new OA\Property(property: 'order_number', type: 'string', example: 'ORD-20261209-1842'),
        new OA\Property(property: 'fulfillment_status', type: 'string', enum: ['pending', 'preparing', 'cancelled', 'shipped', 'delivered'], example: 'preparing'),
        new OA\Property(property: 'currency', type: 'string', example: 'JOD'),
        new OA\Property(property: 'subtotal', type: 'string', example: '85.000'),
        new OA\Property(property: 'shipping_total', type: 'string', example: '3.000'),
        new OA\Property(property: 'grand_total', type: 'string', example: '88.000'),
        new OA\Property(property: 'shipping_carrier', type: 'string', nullable: true, example: 'DHL'),
        new OA\Property(property: 'tracking_number', type: 'string', nullable: true, example: 'DHL-829145'),
        new OA\Property(property: 'shipped_at', type: 'string', format: 'date-time', nullable: true, example: '2026-12-09T12:30:00Z'),
        new OA\Property(property: 'delivered_at', type: 'string', format: 'date-time', nullable: true, example: null),
        new OA\Property(property: 'placed_at', type: 'string', format: 'date-time', nullable: true, example: '2026-12-08T16:10:00Z'),
        new OA\Property(property: 'shipping_address', type: 'object', nullable: true, example: ['name' => 'Samir Haddad', 'city' => 'Amman', 'country' => 'JO']),
        new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/SellerOrderItem')),
    ]
)]
#[OA\Schema(
    schema: 'SellerOrderResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', ref: '#/components/schemas/SellerOrder')]
)]
#[OA\Schema(
    schema: 'SellerOrderCollection',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/SellerOrder')),
        new OA\Property(property: 'links', type: 'object', properties: [
            new OA\Property(property: 'first', type: 'string', nullable: true),
            new OA\Property(property: 'last', type: 'string', nullable: true),
            new OA\Property(property: 'prev', type: 'string', nullable: true),
            new OA\Property(property: 'next', type: 'string', nullable: true),
        ]),
        new OA\Property(property: 'meta', type: 'object', properties: [
            new OA\Property(property: 'current_page', type: 'integer', example: 1),
            new OA\Property(property: 'last_page', type: 'integer', example: 4),
            new OA\Property(property: 'per_page', type: 'integer', example: 15),
            new OA\Property(property: 'total', type: 'integer', example: 52),
        ]),
    ]
)]
#[OA\Schema(
    schema: 'ApiError',
    type: 'object',
    properties: [new OA\Property(property: 'message', type: 'string', example: 'The requested resource could not be found.')]
)]
#[OA\Schema(
    schema: 'ApiValidationError',
    type: 'object',
    properties: [
        new OA\Property(property: 'message', type: 'string', example: 'The given data was invalid.'),
        new OA\Property(property: 'errors', type: 'object', additionalProperties: new OA\AdditionalProperties(type: 'array', items: new OA\Items(type: 'string'))),
    ]
)]
#[OA\Schema(
    schema: 'ProfileData',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 42),
        new OA\Property(property: 'name', type: 'string', example: 'Sara Ahmad'),
        new OA\Property(property: 'email', type: 'string', format: 'email', example: 'sara@example.com'),
        new OA\Property(property: 'phone', type: 'string', nullable: true, example: '+962790001234'),
        new OA\Property(property: 'profile_image_url', type: 'string', format: 'uri', nullable: true, example: 'http://localhost/storage/users/profiles/6fd3e01a-58d9-4798-a1d0-1cd314e97b2e.jpg'),
        new OA\Property(property: 'role', type: 'string', example: 'customer', description: 'Read-only account role.'),
    ]
)]
#[OA\Schema(
    schema: 'ProfileResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', ref: '#/components/schemas/ProfileData')]
)]
#[OA\Schema(
    schema: 'ProfileUpdateRequest',
    type: 'object',
    description: 'Update only the supplied profile fields. The role cannot be changed here.',
    properties: [
        new OA\Property(property: 'name', type: 'string', minLength: 2, maxLength: 255, example: 'Sara Ahmad'),
        new OA\Property(property: 'email', type: 'string', format: 'email', maxLength: 255, example: 'sara@example.com'),
        new OA\Property(property: 'phone', type: 'string', nullable: true, maxLength: 30, example: '+962790001234'),
    ]
)]
#[OA\Schema(
    schema: 'ProfileUpdatedResponse',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', ref: '#/components/schemas/ProfileData'),
        new OA\Property(property: 'message', type: 'string', example: 'Profile updated successfully.'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCartProduct',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 24),
        new OA\Property(property: 'name', type: 'string', example: 'Ceramic Front Brake Pad Set'),
        new OA\Property(property: 'sku', type: 'string', example: 'BP-2041'),
        new OA\Property(property: 'price', type: 'string', example: '42.500'),
        new OA\Property(property: 'currency', type: 'string', example: 'JOD'),
        new OA\Property(property: 'stock_quantity', type: 'integer', example: 12),
        new OA\Property(property: 'image_url', type: 'string', format: 'uri', nullable: true, example: 'http://localhost/storage/products/part.jpg'),
        new OA\Property(property: 'manufacturer', type: 'object', nullable: true, properties: [
            new OA\Property(property: 'id', type: 'integer', example: 3),
            new OA\Property(property: 'name', type: 'string', example: 'Brembo'),
        ]),
        new OA\Property(property: 'seller', type: 'object', nullable: true, properties: [
            new OA\Property(property: 'id', type: 'integer', example: 7),
            new OA\Property(property: 'store_name', type: 'string', example: 'Amman Auto Parts'),
        ]),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCartItem',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 81),
        new OA\Property(property: 'quantity', type: 'integer', example: 2),
        new OA\Property(property: 'line_total', type: 'string', example: '85.000'),
        new OA\Property(property: 'is_available', type: 'boolean', example: true),
        new OA\Property(property: 'product', ref: '#/components/schemas/CustomerCartProduct'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCartTotal',
    type: 'object',
    properties: [
        new OA\Property(property: 'currency', type: 'string', example: 'JOD'),
        new OA\Property(property: 'subtotal', type: 'string', example: '85.000'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCart',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 11),
        new OA\Property(property: 'status', type: 'string', example: 'active'),
        new OA\Property(property: 'item_count', type: 'integer', example: 2, description: 'Sum of item quantities.'),
        new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerCartItem')),
        new OA\Property(property: 'totals', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerCartTotal'), description: 'Subtotals are grouped by currency; shipping and tax are not included.'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCartResponse',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', ref: '#/components/schemas/CustomerCart'),
        new OA\Property(property: 'message', type: 'string', nullable: true, example: 'Product added to cart.'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerOrder',
    type: 'object',
    properties: [
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'cover_url', type: 'string', nullable: true),
        new OA\Property(property: 'id', type: 'integer', example: 4182),
        new OA\Property(property: 'order_number', type: 'string', example: 'CVX-2026-004182'),
        new OA\Property(property: 'placed_at', type: 'string', format: 'date-time', nullable: true, example: '2026-12-11T10:14:00Z'),
        new OA\Property(property: 'items_count', type: 'integer', example: 2, description: 'Total item quantity across this order.'),
        new OA\Property(property: 'currency', type: 'string', example: 'JOD'),
        new OA\Property(property: 'grand_total', type: 'string', example: '119.300'),
        new OA\Property(property: 'status', type: 'string', enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], example: 'paid'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerOrderCollection',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerOrder')),
        new OA\Property(property: 'links', type: 'object', properties: [
            new OA\Property(property: 'first', type: 'string', nullable: true),
            new OA\Property(property: 'last', type: 'string', nullable: true),
            new OA\Property(property: 'prev', type: 'string', nullable: true),
            new OA\Property(property: 'next', type: 'string', nullable: true),
        ]),
        new OA\Property(property: 'meta', type: 'object', properties: [
            new OA\Property(property: 'current_page', type: 'integer', example: 1),
            new OA\Property(property: 'last_page', type: 'integer', example: 4),
            new OA\Property(property: 'per_page', type: 'integer', example: 10),
            new OA\Property(property: 'total', type: 'integer', example: 40),
        ]),
    ]
)]
#[OA\Schema(
    schema: 'CustomerOrderItem',
    type: 'object',
    properties: [
        new OA\Property(property: 'image_url', type: 'string', nullable: true),
        new OA\Property(property: 'id', type: 'integer', example: 81),
        new OA\Property(property: 'seller_order_id', type: 'integer', example: 310),
        new OA\Property(property: 'product_id', type: 'integer', nullable: true, example: 24),
        new OA\Property(property: 'product_name', type: 'string', example: 'Ceramic Front Brake Pad Set'),
        new OA\Property(property: 'sku', type: 'string', example: 'BP-2041'),
        new OA\Property(property: 'unit_price', type: 'string', example: '68.500'),
        new OA\Property(property: 'quantity', type: 'integer', example: 1),
        new OA\Property(property: 'line_total', type: 'string', example: '68.500'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerOrderDetail',
    type: 'object',
    properties: [
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'cover_url', type: 'string', nullable: true),
        new OA\Property(property: 'id', type: 'integer', example: 4182),
        new OA\Property(property: 'order_number', type: 'string', example: 'CVX-2026-004182'),
        new OA\Property(property: 'placed_at', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'items_count', type: 'integer', example: 2),
        new OA\Property(property: 'currency', type: 'string', example: 'JOD'),
        new OA\Property(property: 'grand_total', type: 'string', example: '119.300'),
        new OA\Property(property: 'status', type: 'string', enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], example: 'paid'),
        new OA\Property(property: 'shipping_address', type: 'object', nullable: true, example: ['name' => 'Sara Ahmad', 'city' => 'Amman', 'street' => '12 Zahran Street']),
        new OA\Property(property: 'seller_orders', type: 'array', items: new OA\Items(type: 'object', properties: [
            new OA\Property(property: 'id', type: 'integer', example: 310),
            new OA\Property(property: 'fulfillment_status', type: 'string', example: 'pending'),
            new OA\Property(property: 'shipping_carrier', type: 'string', nullable: true, example: null),
            new OA\Property(property: 'tracking_number', type: 'string', nullable: true, example: null),
            new OA\Property(property: 'shipped_at', type: 'string', format: 'date-time', nullable: true),
            new OA\Property(property: 'delivered_at', type: 'string', format: 'date-time', nullable: true),
        ])),
        new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerOrderItem')),
    ]
)]
#[OA\Schema(
    schema: 'CustomerOrderDetailResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', ref: '#/components/schemas/CustomerOrderDetail')]
)]
#[OA\Schema(
    schema: 'CustomerCar',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 17),
        new OA\Property(property: 'variant_id', type: 'integer', example: 41),
        new OA\Property(property: 'year', type: 'integer', example: 2019),
        new OA\Property(property: 'mileage', type: 'integer', nullable: true, example: 62000),
        new OA\Property(property: 'is_active', type: 'boolean', example: true),
        new OA\Property(property: 'brand', type: 'object', properties: [new OA\Property(property: 'id', type: 'integer', example: 1), new OA\Property(property: 'name', type: 'string', example: 'Toyota')]),
        new OA\Property(property: 'model', type: 'object', properties: [new OA\Property(property: 'id', type: 'integer', example: 12), new OA\Property(property: 'name', type: 'string', example: 'Camry')]),
        new OA\Property(property: 'trim', type: 'string', nullable: true, example: 'Hybrid LE'),
        new OA\Property(property: 'engine_code', type: 'string', nullable: true, example: '2.5L Hybrid'),
        new OA\Property(property: 'year_from', type: 'integer', example: 2018),
        new OA\Property(property: 'year_to', type: 'integer', nullable: true, example: 2022),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarCollection',
    type: 'object',
    properties: [new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerCar'))]
)]
#[OA\Schema(
    schema: 'CustomerCarResponse',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', ref: '#/components/schemas/CustomerCar'),
        new OA\Property(property: 'message', type: 'string', example: 'Vehicle saved successfully.'),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarRequest',
    type: 'object',
    required: ['variant_id', 'year'],
    properties: [
        new OA\Property(property: 'variant_id', type: 'integer', example: 41),
        new OA\Property(property: 'year', type: 'integer', example: 2019),
        new OA\Property(property: 'mileage', type: 'integer', nullable: true, example: 62000),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarUpdateRequest',
    type: 'object',
    properties: [
        new OA\Property(property: 'variant_id', type: 'integer', example: 41),
        new OA\Property(property: 'year', type: 'integer', example: 2019),
        new OA\Property(property: 'mileage', type: 'integer', nullable: true, example: 62000),
        new OA\Property(property: 'is_active', type: 'boolean', example: true),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarVariantOption',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 41),
        new OA\Property(property: 'model_id', type: 'integer', example: 12),
        new OA\Property(property: 'trim', type: 'string', nullable: true, example: 'Hybrid LE'),
        new OA\Property(property: 'year_from', type: 'integer', example: 2018),
        new OA\Property(property: 'year_to', type: 'integer', nullable: true, example: 2022),
        new OA\Property(property: 'body_type', type: 'string', nullable: true, example: 'Sedan'),
        new OA\Property(property: 'drivetrain', type: 'string', nullable: true, example: 'FWD'),
        new OA\Property(property: 'engine_code', type: 'string', nullable: true, example: '2.5L Hybrid'),
        new OA\Property(property: 'transmission', type: 'string', nullable: true, example: 'Automatic'),
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'updated_at', type: 'string', format: 'date-time', nullable: true),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarModelOption',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 12),
        new OA\Property(property: 'brand_id', type: 'integer', example: 1),
        new OA\Property(property: 'name', type: 'string', example: 'Camry'),
        new OA\Property(property: 'image_path', type: 'string', nullable: true, example: null),
        new OA\Property(property: 'car_variants', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerCarVariantOption')),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarBrandOption',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'name', type: 'string', example: 'Toyota'),
        new OA\Property(property: 'deleted_at', type: 'string', format: 'date-time', nullable: true, example: null),
        new OA\Property(property: 'car_models', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerCarModelOption')),
    ]
)]
#[OA\Schema(
    schema: 'CustomerCarCatalogResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/CustomerCarBrandOption'))]
)]
#[OA\Schema(
    schema: 'UserAddress',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 9),
        new OA\Property(property: 'label', type: 'string', example: 'Home'),
        new OA\Property(property: 'name', type: 'string', example: 'Sara Ahmad'),
        new OA\Property(property: 'phone', type: 'string', example: '+962 7 9000 1234'),
        new OA\Property(property: 'address', type: 'string', example: '12 Zahran Street, 3rd floor'),
        new OA\Property(property: 'city', type: 'string', example: 'Amman'),
        new OA\Property(property: 'district', type: 'string', nullable: true, example: 'Jabal Amman'),
        new OA\Property(property: 'notes', type: 'string', nullable: true, example: 'Call on arrival.'),
        new OA\Property(property: 'is_default', type: 'boolean', example: true),
        new OA\Property(property: 'created_at', type: 'string', format: 'date-time'),
        new OA\Property(property: 'updated_at', type: 'string', format: 'date-time'),
    ]
)]
#[OA\Schema(
    schema: 'UserAddressCollection',
    type: 'object',
    properties: [new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/UserAddress'))]
)]
#[OA\Schema(
    schema: 'UserAddressResponse',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', ref: '#/components/schemas/UserAddress'),
        new OA\Property(property: 'message', type: 'string', example: 'Address saved successfully.'),
    ]
)]
#[OA\Schema(
    schema: 'UserAddressRequest',
    type: 'object',
    required: ['name', 'phone', 'address', 'city'],
    properties: [
        new OA\Property(property: 'label', type: 'string', maxLength: 50, example: 'Home'),
        new OA\Property(property: 'name', type: 'string', maxLength: 150, example: 'Sara Ahmad'),
        new OA\Property(property: 'phone', type: 'string', maxLength: 30, example: '+962 7 9000 1234'),
        new OA\Property(property: 'address', type: 'string', maxLength: 10000, example: '12 Zahran Street, 3rd floor'),
        new OA\Property(property: 'city', type: 'string', maxLength: 120, example: 'Amman'),
        new OA\Property(property: 'district', type: 'string', nullable: true, maxLength: 120, example: 'Jabal Amman'),
        new OA\Property(property: 'notes', type: 'string', nullable: true, maxLength: 10000, example: 'Call on arrival.'),
        new OA\Property(property: 'is_default', type: 'boolean', example: true),
    ]
)]
#[OA\Schema(
    schema: 'UserAddressUpdateRequest',
    type: 'object',
    properties: [
        new OA\Property(property: 'label', type: 'string', maxLength: 50, example: 'Office'),
        new OA\Property(property: 'name', type: 'string', maxLength: 150, example: 'Sara Ahmad'),
        new OA\Property(property: 'phone', type: 'string', maxLength: 30, example: '+962 7 9000 1234'),
        new OA\Property(property: 'address', type: 'string', maxLength: 10000, example: 'Abdali Boulevard, Building 5'),
        new OA\Property(property: 'city', type: 'string', maxLength: 120, example: 'Amman'),
        new OA\Property(property: 'district', type: 'string', nullable: true, maxLength: 120, example: 'Abdali'),
        new OA\Property(property: 'notes', type: 'string', nullable: true, maxLength: 10000, example: 'Use main entrance.'),
        new OA\Property(property: 'is_default', type: 'boolean', example: false),
    ]
)]
#[OA\Schema(
    schema: 'PublicProductImage',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 31),
        new OA\Property(property: 'product_id', type: 'integer', example: 24),
        new OA\Property(property: 'image_path', type: 'string', example: 'products/part-photo.jpg'),
        new OA\Property(property: 'url', type: 'string', format: 'uri', example: 'http://localhost/storage/products/part-photo.jpg'),
        new OA\Property(property: 'sort_order', type: 'integer', example: 0),
    ]
)]
#[OA\Schema(
    schema: 'PublicProductVariant',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 41),
        new OA\Property(property: 'model_id', type: 'integer', example: 12),
        new OA\Property(property: 'trim', type: 'string', nullable: true, example: 'Hybrid LE'),
        new OA\Property(property: 'year_from', type: 'integer', example: 2018),
        new OA\Property(property: 'year_to', type: 'integer', nullable: true, example: 2022),
        new OA\Property(property: 'body_type', type: 'string', nullable: true, example: 'Sedan'),
        new OA\Property(property: 'drivetrain', type: 'string', nullable: true, example: 'FWD'),
        new OA\Property(property: 'engine_code', type: 'string', nullable: true, example: '2.5L Hybrid'),
        new OA\Property(property: 'transmission', type: 'string', nullable: true, example: 'Automatic'),
        new OA\Property(property: 'car_model', type: 'object', properties: [
            new OA\Property(property: 'id', type: 'integer', example: 12),
            new OA\Property(property: 'brand_id', type: 'integer', example: 1),
            new OA\Property(property: 'name', type: 'string', example: 'Camry'),
            new OA\Property(property: 'brand', type: 'object', properties: [
                new OA\Property(property: 'id', type: 'integer', example: 1),
                new OA\Property(property: 'name', type: 'string', example: 'Toyota'),
            ]),
        ]),
        new OA\Property(property: 'pivot', type: 'object', properties: [
            new OA\Property(property: 'product_id', type: 'integer', example: 24),
            new OA\Property(property: 'variant_id', type: 'integer', example: 41),
            new OA\Property(property: 'id', type: 'integer', example: 87),
        ]),
    ]
)]
#[OA\Schema(
    schema: 'PublicProduct',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 24),
        new OA\Property(property: 'seller_id', type: 'integer', example: 5),
        new OA\Property(property: 'manufacturer_id', type: 'integer', nullable: true, example: 7),
        new OA\Property(property: 'name', type: 'string', example: 'Ceramic Front Brake Pad Set'),
        new OA\Property(property: 'category', type: 'string', nullable: true, example: 'Brakes'),
        new OA\Property(property: 'sku', type: 'string', example: 'BRM-PAD-8421'),
        new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Low-dust ceramic brake pads.'),
        new OA\Property(property: 'image_path', type: 'string', nullable: true, example: 'products/main-photo.jpg'),
        new OA\Property(property: 'price', type: 'string', example: '68.500'),
        new OA\Property(property: 'currency', type: 'string', example: 'JOD'),
        new OA\Property(property: 'stock_quantity', type: 'integer', example: 12),
        new OA\Property(property: 'status', type: 'string', example: 'active'),
        new OA\Property(property: 'is_active', type: 'boolean', example: true),
        new OA\Property(property: 'manufacturer', ref: '#/components/schemas/Manufacturer', nullable: true),
        new OA\Property(property: 'seller', type: 'object', properties: [
            new OA\Property(property: 'id', type: 'integer', example: 5),
            new OA\Property(property: 'store_name', type: 'string', example: 'Amman Auto Parts'),
        ]),
        new OA\Property(property: 'images', type: 'array', items: new OA\Items(ref: '#/components/schemas/PublicProductImage')),
        new OA\Property(property: 'car_variants', type: 'array', items: new OA\Items(ref: '#/components/schemas/PublicProductVariant')),
    ]
)]
#[OA\Schema(
    schema: 'PublicProductCollection',
    type: 'object',
    properties: [
        new OA\Property(property: 'data', type: 'array', items: new OA\Items(ref: '#/components/schemas/PublicProduct')),
        new OA\Property(property: 'links', type: 'object', properties: [
            new OA\Property(property: 'first', type: 'string', nullable: true),
            new OA\Property(property: 'last', type: 'string', nullable: true),
            new OA\Property(property: 'prev', type: 'string', nullable: true),
            new OA\Property(property: 'next', type: 'string', nullable: true),
        ]),
        new OA\Property(property: 'meta', type: 'object', properties: [
            new OA\Property(property: 'current_page', type: 'integer', example: 1),
            new OA\Property(property: 'last_page', type: 'integer', example: 5),
            new OA\Property(property: 'per_page', type: 'integer', example: 8),
            new OA\Property(property: 'total', type: 'integer', example: 37),
        ]),
    ]
)]
#[OA\Schema(
    schema: 'PublicProductResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', ref: '#/components/schemas/PublicProduct')]
)]
#[OA\Schema(
    schema: 'Manufacturer',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 7),
        new OA\Property(property: 'name', type: 'string', example: 'Acme Parts'),
    ]
)]
#[OA\Schema(
    schema: 'SellerStore',
    type: 'object',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 12),
        new OA\Property(property: 'store_name', type: 'string', example: 'Carvix Auto Parts'),
        new OA\Property(property: 'contact_email', type: 'string', format: 'email', nullable: true, example: 'parts@example.com'),
        new OA\Property(property: 'phone', type: 'string', nullable: true, example: '+962 6 555 0101'),
        new OA\Property(property: 'address', type: 'string', nullable: true, example: 'Amman, Jordan'),
        new OA\Property(property: 'return_policy', type: 'string', nullable: true, example: 'Returns accepted within 14 days.'),
        new OA\Property(property: 'manufacturers', type: 'array', items: new OA\Items(ref: '#/components/schemas/Manufacturer')),
    ]
)]
#[OA\Schema(
    schema: 'SellerStoreResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', ref: '#/components/schemas/SellerStore')]
)]
#[OA\Schema(
    schema: 'AdminSellerManufacturerListResponse',
    type: 'object',
    properties: [new OA\Property(property: 'data', type: 'object', properties: [
        new OA\Property(property: 'seller_id', type: 'integer', example: 12),
        new OA\Property(property: 'assigned', type: 'array', items: new OA\Items(ref: '#/components/schemas/Manufacturer')),
        new OA\Property(property: 'available', type: 'array', items: new OA\Items(type: 'object', properties: [
            new OA\Property(property: 'id', type: 'integer', example: 7),
            new OA\Property(property: 'name', type: 'string', example: 'Acme Parts'),
            new OA\Property(property: 'assigned', type: 'boolean', example: true),
        ])),
    ])]
)]
#[OA\Schema(
    schema: 'SellerManufacturerRevokeConflict',
    type: 'object',
    properties: [
        new OA\Property(property: 'message', type: 'string', example: 'Removing these manufacturers affects existing seller products. Confirm to apply the assignment changes.'),
        new OA\Property(property: 'affected_products_count', type: 'integer', example: 3),
        new OA\Property(property: 'manufacturers', type: 'array', items: new OA\Items(type: 'string', example: 'Acme Parts')),
    ]
)]
final class ApiDocumentation
{
    private const AUTH = [['sanctum' => []]];
    private const SESSION_AUTH = [['laravelSession' => [], 'csrfToken' => []]];

    #[OA\Post(path: '/register', operationId: 'registerUser', summary: 'Create a customer account', tags: ['Authentication'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', required: ['name', 'email', 'password', 'password_confirmation'], properties: [new OA\Property(property: 'name', type: 'string', maxLength: 255), new OA\Property(property: 'email', type: 'string', format: 'email'), new OA\Property(property: 'password', type: 'string', format: 'password'), new OA\Property(property: 'password_confirmation', type: 'string', format: 'password')])), responses: [new OA\Response(response: 204, description: 'Account created and signed in'), new OA\Response(response: 422, description: 'Validation failed')])]
    public function register(): void {}

    #[OA\Post(path: '/login', operationId: 'loginUser', summary: 'Sign in with email and password', tags: ['Authentication'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', required: ['email', 'password'], properties: [new OA\Property(property: 'email', type: 'string', format: 'email'), new OA\Property(property: 'password', type: 'string', format: 'password'), new OA\Property(property: 'remember', type: 'boolean') ])), responses: [new OA\Response(response: 204, description: 'Signed in'), new OA\Response(response: 422, description: 'Invalid credentials or too many attempts')])]
    public function login(): void {}

    #[OA\Post(path: '/forgot-password', operationId: 'requestPasswordReset', summary: 'Send a password reset link', tags: ['Authentication'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', required: ['email'], properties: [new OA\Property(property: 'email', type: 'string', format: 'email')])), responses: [new OA\Response(response: 200, description: 'Reset link sent'), new OA\Response(response: 422, description: 'Email is invalid or reset link could not be sent')])]
    public function forgotPassword(): void {}

    #[OA\Post(path: '/reset-password', operationId: 'resetPassword', summary: 'Set a new password using a reset token', tags: ['Authentication'], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', required: ['token', 'email', 'password', 'password_confirmation'], properties: [new OA\Property(property: 'token', type: 'string'), new OA\Property(property: 'email', type: 'string', format: 'email'), new OA\Property(property: 'password', type: 'string', format: 'password'), new OA\Property(property: 'password_confirmation', type: 'string', format: 'password')])), responses: [new OA\Response(response: 200, description: 'Password reset'), new OA\Response(response: 422, description: 'Invalid or expired reset token, or validation failed')])]
    public function resetPassword(): void {}

    #[OA\Get(path: '/verify-email/{id}/{hash}', operationId: 'verifyUserEmail', summary: 'Verify the signed-in user email address', tags: ['Authentication'], security: self::SESSION_AUTH, parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')), new OA\Parameter(name: 'hash', in: 'path', required: true, schema: new OA\Schema(type: 'string')), new OA\Parameter(name: 'expires', in: 'query', required: true, schema: new OA\Schema(type: 'integer')), new OA\Parameter(name: 'signature', in: 'query', required: true, schema: new OA\Schema(type: 'string'))], responses: [new OA\Response(response: 302, description: 'Redirects after email verification'), new OA\Response(response: 403, description: 'Invalid signature or unauthenticated')])]
    public function verifyEmail(): void {}

    #[OA\Post(path: '/email/verification-notification', operationId: 'resendVerificationEmail', summary: 'Send a new email verification link', tags: ['Authentication'], security: self::SESSION_AUTH, responses: [new OA\Response(response: 200, description: 'Verification link sent'), new OA\Response(response: 302, description: 'Already verified; redirects to the dashboard'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 429, description: 'Too many requests')])]
    public function resendVerificationEmail(): void {}

    #[OA\Post(path: '/logout', operationId: 'logoutUser', summary: 'Sign out and invalidate the session', tags: ['Authentication'], security: self::SESSION_AUTH, responses: [new OA\Response(response: 204, description: 'Signed out'), new OA\Response(response: 401, description: 'Unauthenticated')])]
    public function logout(): void {}

    #[OA\Get(path: '/api/user', operationId: 'getAuthenticatedUser', summary: 'Get the signed-in user', tags: ['Authentication'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Authenticated user'), new OA\Response(response: 401, description: 'Unauthenticated')])]
    public function authenticatedUser(): void {}

    #[OA\Get(path: '/api/admin/dashboard', operationId: 'getAdminDashboard', summary: 'Get admin dashboard totals and recent orders', tags: ['Admin dashboard'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Dashboard data'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function adminDashboard(): void {}

    #[OA\Get(path: '/api/admin/dashboard/sales-overview', operationId: 'getSalesOverview', summary: 'Get daily sales for the current month', tags: ['Admin dashboard'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Daily sales data'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function salesOverview(): void {}

    #[OA\Get(path: '/api/admin/dashboard/orders-overview', operationId: 'getOrdersOverview', summary: 'Get daily order totals for the current month', tags: ['Admin dashboard'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Daily order data'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function ordersOverview(): void {}

    #[OA\Get(path: '/api/admin/dashboard/AllOrdersByStatus', operationId: 'getOrdersByStatus', summary: 'Count orders grouped by status', tags: ['Admin dashboard'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Order counts by status'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function ordersByStatus(): void {}

    #[OA\Get(path: '/api/admin/orders/getAllOrders', operationId: 'listAdminOrders', summary: 'List orders', tags: ['Admin orders'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Orders list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function listOrders(): void {}

    #[OA\Get(path: '/api/admin/orders/summary', operationId: 'getOrderSummary', summary: 'Get order totals and revenue summary', tags: ['Admin orders'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Order summary'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function orderSummary(): void {}

    #[OA\Get(path: '/api/admin/orders/{order}', operationId: 'getOrderDetails', summary: 'Get order details', tags: ['Admin orders'], security: self::AUTH, parameters: [new OA\Parameter(name: 'order', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Order details'), new OA\Response(response: 404, description: 'Order not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function orderDetails(): void {}

    #[OA\Put(path: '/api/admin/orders/{order}', operationId: 'updateOrder', summary: 'Update an order', tags: ['Admin orders'], security: self::AUTH, parameters: [new OA\Parameter(name: 'order', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', description: 'Order fields to update')) , responses: [new OA\Response(response: 200, description: 'Order updated'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 404, description: 'Order not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function updateOrder(): void {}

    #[OA\Delete(path: '/api/admin/orders/{order}', operationId: 'deleteOrder', summary: 'Delete an order', tags: ['Admin orders'], security: self::AUTH, parameters: [new OA\Parameter(name: 'order', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Order deleted'), new OA\Response(response: 404, description: 'Order not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function deleteOrder(): void {}

    #[OA\Get(path: '/api/admin/users/getAllUsers', operationId: 'listAdminUsers', summary: 'List users', tags: ['Admin users'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Users list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function listUsers(): void {}

    #[OA\Get(path: '/api/admin/users/summary', operationId: 'getUserSummary', summary: 'Get user totals grouped by role', tags: ['Admin users'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'User summary'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function userSummary(): void {}

    #[OA\Get(path: '/api/admin/users/{user}', operationId: 'getUserDetails', summary: 'Get user details and recent orders', tags: ['Admin users'], security: self::AUTH, parameters: [new OA\Parameter(name: 'user', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'User details'), new OA\Response(response: 404, description: 'User not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function userDetails(): void {}

    #[OA\Put(path: '/api/admin/users/{user}', operationId: 'updateUser', summary: 'Update a user', tags: ['Admin users'], security: self::AUTH, parameters: [new OA\Parameter(name: 'user', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', description: 'User fields to update')), responses: [new OA\Response(response: 200, description: 'User updated'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 404, description: 'User not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function updateUser(): void {}

    #[OA\Delete(path: '/api/admin/users/{user}', operationId: 'deleteUser', summary: 'Delete a user', tags: ['Admin users'], security: self::AUTH, parameters: [new OA\Parameter(name: 'user', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'User deleted'), new OA\Response(response: 403, description: 'Cannot delete the signed-in account or admin access required'), new OA\Response(response: 404, description: 'User not found'), new OA\Response(response: 401, description: 'Unauthenticated')])]
    public function deleteUser(): void {}

    #[OA\Get(path: '/api/admin/sellers/getAllSellers', operationId: 'listAdminSellers', summary: 'List sellers', tags: ['Admin sellers'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Sellers list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function listSellers(): void {}

    #[OA\Get(path: '/api/admin/sellers/counts', operationId: 'getSellerCounts', summary: 'Get seller totals by status', tags: ['Admin sellers'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Seller counts'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function sellerCounts(): void {}

    #[OA\Patch(path: '/api/admin/sellers/{seller}/approve', operationId: 'approveSeller', summary: 'Approve a pending seller', tags: ['Admin sellers'], security: self::AUTH, parameters: [new OA\Parameter(name: 'seller', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Seller approved'), new OA\Response(response: 409, description: 'Seller is not pending approval'), new OA\Response(response: 404, description: 'Seller not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function approveSeller(): void {}

    #[OA\Patch(path: '/api/admin/sellers/{seller}/activate', operationId: 'activateSeller', summary: 'Activate a seller', tags: ['Admin sellers'], security: self::AUTH, parameters: [new OA\Parameter(name: 'seller', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Seller activated'), new OA\Response(response: 404, description: 'Seller not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function activateSeller(): void {}

    #[OA\Delete(path: '/api/admin/sellers/{seller}', operationId: 'deactivateSeller', summary: 'Deactivate a seller', tags: ['Admin sellers'], security: self::AUTH, parameters: [new OA\Parameter(name: 'seller', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Seller deactivated'), new OA\Response(response: 404, description: 'Seller not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function deactivateSeller(): void {}

    #[OA\Get(
        path: '/api/admin/sellers/{seller}/manufacturers',
        operationId: 'getSellerManufacturersForAdmin',
        summary: 'List a seller’s assigned and available manufacturers',
        description: 'Returns the seller’s current assignments and all manufacturers with an assigned flag.',
        tags: ['Admin Sellers'],
        security: self::AUTH,
        parameters: [new OA\Parameter(name: 'seller', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 12))],
        responses: [
            new OA\Response(response: 200, description: 'Assigned and available manufacturers', content: new OA\JsonContent(ref: '#/components/schemas/AdminSellerManufacturerListResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'Admin role required', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 404, description: 'Seller not found', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function getSellerManufacturersForAdmin(): void {}

    #[OA\Put(
        path: '/api/admin/sellers/{seller}/manufacturers',
        operationId: 'syncSellerManufacturersForAdmin',
        summary: 'Replace a seller’s authorized manufacturer assignments',
        description: 'Synchronizes manufacturer_ids. Removing manufacturers with products assigned to them returns 409 unless confirm is true. The affected product count excludes legacy products whose manufacturer_id is null. Confirmed revocation never deletes or hides products.',
        tags: ['Admin Sellers'],
        security: self::AUTH,
        parameters: [new OA\Parameter(name: 'seller', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 12))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            type: 'object',
            required: ['manufacturer_ids'],
            properties: [
                new OA\Property(property: 'manufacturer_ids', type: 'array', items: new OA\Items(type: 'integer'), example: [7, 9]),
                new OA\Property(property: 'confirm', type: 'boolean', nullable: true, example: false),
            ]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Assignments synchronized; includes affected product count'),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'Admin role required', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 404, description: 'Seller not found', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 409, description: 'Products would be affected by revocation; no assignments changed', content: new OA\JsonContent(ref: '#/components/schemas/SellerManufacturerRevokeConflict')),
            new OA\Response(response: 422, description: 'Invalid manufacturer IDs or confirmation value', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function syncSellerManufacturersForAdmin(): void {}

    #[OA\Get(path: '/api/admin/car-brands', operationId: 'listAdminCarBrands', summary: 'List car brands for administration', tags: ['Admin car brands'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Car brands list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function listAdminCarBrands(): void {}

    #[OA\Post(path: '/api/admin/car-brands', operationId: 'createCarBrand', summary: 'Create a car brand', tags: ['Admin car brands'], security: self::AUTH, requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', required: ['name'], properties: [new OA\Property(property: 'name', type: 'string', maxLength: 120)])), responses: [new OA\Response(response: 201, description: 'Car brand created'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function createCarBrand(): void {}

    #[OA\Get(path: '/api/admin/car-brands/count', operationId: 'getCarBrandCount', summary: 'Get total car brand count', tags: ['Admin car brands'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Brand count'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function carBrandCount(): void {}

    #[OA\Get(path: '/api/admin/car-brands/inactive', operationId: 'listInactiveCarBrands', summary: 'List deleted car brands', tags: ['Admin car brands'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Inactive brands list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function inactiveCarBrands(): void {}

    #[OA\Get(path: '/api/admin/car-brands/inactive/count', operationId: 'getInactiveCarBrandCount', summary: 'Get inactive car brand count', tags: ['Admin car brands'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Inactive brand count'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function inactiveCarBrandCount(): void {}

    #[OA\Post(path: '/api/admin/car-brands/{brandId}/restore', operationId: 'restoreCarBrand', summary: 'Restore a deleted car brand', tags: ['Admin car brands'], security: self::AUTH, parameters: [new OA\Parameter(name: 'brandId', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Car brand restored'), new OA\Response(response: 404, description: 'Brand not found'), new OA\Response(response: 409, description: 'Brand is already active'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function restoreCarBrand(): void {}

    #[OA\Get(path: '/api/admin/car-brands/{carBrand}', operationId: 'getAdminCarBrand', summary: 'Get a car brand and its models', tags: ['Admin car brands'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carBrand', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Car brand details'), new OA\Response(response: 404, description: 'Brand not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function getAdminCarBrand(): void {}

    #[OA\Put(path: '/api/admin/car-brands/{carBrand}', operationId: 'updateCarBrand', summary: 'Update a car brand', tags: ['Admin car brands'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carBrand', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', properties: [new OA\Property(property: 'name', type: 'string', maxLength: 120)])), responses: [new OA\Response(response: 200, description: 'Car brand updated'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 404, description: 'Brand not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    #[OA\Patch(path: '/api/admin/car-brands/{carBrand}', operationId: 'patchCarBrand', summary: 'Partially update a car brand', tags: ['Admin car brands'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carBrand', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', properties: [new OA\Property(property: 'name', type: 'string', maxLength: 120)])), responses: [new OA\Response(response: 200, description: 'Car brand updated'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 404, description: 'Brand not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function updateCarBrand(): void {}

    #[OA\Delete(path: '/api/admin/car-brands/{carBrand}', operationId: 'deleteCarBrand', summary: 'Delete a car brand', tags: ['Admin car brands'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carBrand', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Car brand deleted'), new OA\Response(response: 404, description: 'Brand not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function deleteCarBrand(): void {}

    #[OA\Get(path: '/api/admin/car-models', operationId: 'listCarModels', summary: 'List car models', tags: ['Admin car models'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Car models list'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function listCarModels(): void {}

    #[OA\Post(path: '/api/admin/car-models', operationId: 'createCarModel', summary: 'Create a car model', tags: ['Admin car models'], security: self::AUTH, requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', required: ['brand_id', 'name'], properties: [new OA\Property(property: 'brand_id', type: 'integer'), new OA\Property(property: 'name', type: 'string', maxLength: 120)])), responses: [new OA\Response(response: 201, description: 'Car model created'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function createCarModel(): void {}

    #[OA\Get(path: '/api/admin/car-models/count', operationId: 'getCarModelCount', summary: 'Get total car model count', tags: ['Admin car models'], security: self::AUTH, responses: [new OA\Response(response: 200, description: 'Car model count'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function carModelCount(): void {}

    #[OA\Get(path: '/api/admin/car-models/{carModel}', operationId: 'getCarModel', summary: 'Get a car model and its variants', tags: ['Admin car models'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carModel', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Car model details'), new OA\Response(response: 404, description: 'Model not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function getCarModel(): void {}

    #[OA\Put(path: '/api/admin/car-models/{carModel}', operationId: 'updateCarModel', summary: 'Update a car model', tags: ['Admin car models'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carModel', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', properties: [new OA\Property(property: 'brand_id', type: 'integer'), new OA\Property(property: 'name', type: 'string', maxLength: 120)])), responses: [new OA\Response(response: 200, description: 'Car model updated'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 404, description: 'Model not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    #[OA\Patch(path: '/api/admin/car-models/{carModel}', operationId: 'patchCarModel', summary: 'Partially update a car model', tags: ['Admin car models'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carModel', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(type: 'object', properties: [new OA\Property(property: 'brand_id', type: 'integer'), new OA\Property(property: 'name', type: 'string', maxLength: 120)])), responses: [new OA\Response(response: 200, description: 'Car model updated'), new OA\Response(response: 422, description: 'Validation failed'), new OA\Response(response: 404, description: 'Model not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function updateCarModel(): void {}

    #[OA\Delete(path: '/api/admin/car-models/{carModel}', operationId: 'deleteCarModel', summary: 'Delete a car model', tags: ['Admin car models'], security: self::AUTH, parameters: [new OA\Parameter(name: 'carModel', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 204, description: 'Car model deleted'), new OA\Response(response: 409, description: 'Model has vehicle variants'), new OA\Response(response: 404, description: 'Model not found'), new OA\Response(response: 401, description: 'Unauthenticated'), new OA\Response(response: 403, description: 'Admin role required')])]
    public function deleteCarModel(): void {}

    #[OA\Get(path: '/api/car-brands', operationId: 'listPublicCarBrands', summary: 'List public car brands', tags: ['Car brands'], responses: [new OA\Response(response: 200, description: 'Car brands list')])]
    public function listPublicCarBrands(): void {}

    #[OA\Get(path: '/api/car-brands/{carBrand}', operationId: 'getPublicCarBrand', summary: 'Get a public car brand', tags: ['Car brands'], parameters: [new OA\Parameter(name: 'carBrand', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))], responses: [new OA\Response(response: 200, description: 'Car brand details'), new OA\Response(response: 404, description: 'Brand not found')])]
    public function getPublicCarBrand(): void {}

    #[OA\Get(
        path: '/api/seller/orders',
        operationId: 'listSellerOrders',
        summary: 'List orders containing products belonging to the signed-in seller',
        description: 'Returns only this seller’s fulfilment records and their own line items. Results are eager loaded and paginated.',
        tags: ['Seller Orders'],
        security: self::AUTH,
        parameters: [
            new OA\Parameter(name: 'search', in: 'query', description: 'Match an order number', schema: new OA\Schema(type: 'string', maxLength: 100)),
            new OA\Parameter(name: 'fulfillment_status', in: 'query', schema: new OA\Schema(type: 'string', enum: ['pending', 'preparing', 'cancelled', 'shipped', 'delivered'])),
            new OA\Parameter(name: 'date_from', in: 'query', description: 'Earliest placed_at date, inclusive', schema: new OA\Schema(type: 'string', format: 'date')),
            new OA\Parameter(name: 'date_to', in: 'query', description: 'Latest placed_at date, inclusive', schema: new OA\Schema(type: 'string', format: 'date')),
            new OA\Parameter(name: 'sort', in: 'query', schema: new OA\Schema(type: 'string', enum: ['placed_at', 'order_number', 'grand_total', 'fulfillment_status'], default: 'placed_at')),
            new OA\Parameter(name: 'direction', in: 'query', schema: new OA\Schema(type: 'string', enum: ['asc', 'desc'], default: 'desc')),
            new OA\Parameter(name: 'page', in: 'query', schema: new OA\Schema(type: 'integer', minimum: 1, default: 1)),
            new OA\Parameter(name: 'per_page', in: 'query', schema: new OA\Schema(type: 'integer', minimum: 1, maximum: 100, default: 15)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Paginated seller orders', content: new OA\JsonContent(ref: '#/components/schemas/SellerOrderCollection')),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'A seller account is required', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 422, description: 'Invalid filters', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function listSellerOrders(): void {}

    #[OA\Get(
        path: '/api/seller/orders/{sellerOrder}',
        operationId: 'getSellerOrder',
        summary: 'Get one seller order',
        description: 'Shows this seller’s fulfilment record, shipping details, and only the line items assigned to that seller order.',
        tags: ['Seller Orders'],
        security: self::AUTH,
        parameters: [new OA\Parameter(name: 'sellerOrder', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 310))],
        responses: [
            new OA\Response(response: 200, description: 'Seller order details', content: new OA\JsonContent(ref: '#/components/schemas/SellerOrderResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'Order belongs to another seller', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 404, description: 'Seller order not found'),
        ]
    )]
    public function getSellerOrder(): void {}

    #[OA\Patch(
        path: '/api/seller/orders/{sellerOrder}/status',
        operationId: 'updateSellerOrderStatus',
        summary: 'Advance a seller order fulfilment status',
        description: 'Allowed transitions are pending to preparing or cancelled, preparing to shipped or cancelled, and shipped to delivered. Shipping carrier and tracking number may be sent only when moving to shipped.',
        tags: ['Seller Orders'],
        security: self::AUTH,
        parameters: [new OA\Parameter(name: 'sellerOrder', in: 'path', required: true, schema: new OA\Schema(type: 'integer', example: 310))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            type: 'object',
            required: ['status'],
            properties: [
                new OA\Property(property: 'status', type: 'string', enum: ['pending', 'preparing', 'cancelled', 'shipped', 'delivered'], example: 'shipped'),
                new OA\Property(property: 'shipping_carrier', type: 'string', nullable: true, maxLength: 80, example: 'DHL'),
                new OA\Property(property: 'tracking_number', type: 'string', nullable: true, maxLength: 120, example: 'DHL-829145'),
            ]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Status updated', content: new OA\JsonContent(ref: '#/components/schemas/SellerOrderResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'Order belongs to another seller', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 404, description: 'Seller order not found'),
            new OA\Response(response: 422, description: 'Invalid status or transition', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function updateSellerOrderStatus(): void {}

    #[OA\Get(
        path: '/api/seller/store',
        operationId: 'getSellerStore',
        summary: 'Get the signed-in seller store profile',
        description: 'Returns editable store profile fields and authorized manufacturers from the seller assignment pivot. Manufacturer assignments are read-only through this API.',
        tags: ['Seller Store'],
        security: self::AUTH,
        responses: [
            new OA\Response(response: 200, description: 'Store profile and authorized manufacturers', content: new OA\JsonContent(ref: '#/components/schemas/SellerStoreResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'A seller account is required', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    public function getSellerStore(): void {}

    #[OA\Put(
        path: '/api/seller/store',
        operationId: 'updateSellerStore',
        summary: 'Update the signed-in seller store profile',
        description: 'Updates only store_name, contact_email, phone, address, and return_policy. Authorized manufacturers are read-only; any manufacturers property in the request body is ignored.',
        tags: ['Seller Store'],
        security: self::AUTH,
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            type: 'object',
            properties: [
                new OA\Property(property: 'store_name', type: 'string', maxLength: 150, example: 'Carvix Auto Parts'),
                new OA\Property(property: 'contact_email', type: 'string', format: 'email', nullable: true, maxLength: 255, example: 'parts@example.com'),
                new OA\Property(property: 'phone', type: 'string', nullable: true, maxLength: 40, example: '+962 6 555 0101'),
                new OA\Property(property: 'address', type: 'string', nullable: true, maxLength: 10000, example: 'Amman, Jordan'),
                new OA\Property(property: 'return_policy', type: 'string', nullable: true, maxLength: 20000, example: 'Returns accepted within 14 days.'),
            ]
        )),
        responses: [
            new OA\Response(response: 200, description: 'Store profile updated', content: new OA\JsonContent(ref: '#/components/schemas/SellerStoreResponse')),
            new OA\Response(response: 401, description: 'Unauthenticated', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 403, description: 'A seller account is required', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 422, description: 'Validation failed', content: new OA\JsonContent(ref: '#/components/schemas/ApiValidationError')),
        ]
    )]
    public function updateSellerStore(): void {}
}
