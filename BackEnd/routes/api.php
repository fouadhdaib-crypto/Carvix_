<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\CarBrandController as AdminCarBrandController;
use App\Http\Controllers\Api\Admin\CarModelController as AdminCarModelController;
use App\Http\Controllers\Api\Admin\OrdersController;
use App\Http\Controllers\Api\Admin\SellersController;
use App\Http\Controllers\Api\Admin\SellerManufacturerController;
use App\Http\Controllers\Api\Admin\UsersController;
use App\Http\Controllers\Api\Admin\ProductsController as AdminProductsController;
use App\Http\Controllers\Api\Seller\DashboardController as SellerDashboardController;
use App\Http\Controllers\Api\Seller\ProductController as SellerProductController;
use App\Http\Controllers\Api\Public\CarBrandController;
use App\Http\Controllers\Api\Seller\OrderController as SellerOrderController;
use App\Http\Controllers\Api\Seller\StoreController as SellerStoreController;
use App\Http\Controllers\Api\Public\ProfileController as ProfileController;
use App\Http\Controllers\Api\Public\UserAddressController;
use App\Http\Controllers\Api\Public\ProductController as PublicProductController;
use App\Http\Controllers\Api\Public\SmartSearchController;
use App\Http\Controllers\Api\Customer\OrderController as CustomerOrderController;
use App\Http\Controllers\Api\Customer\UserCarController as CustomerUserCarController;
use App\Http\Controllers\Api\Customer\CartController as CustomerCartController;
use App\Http\Controllers\Api\Customer\PaymentController as CustomerPaymentController;
use App\Http\Controllers\Api\Seller\TransferController as SellerTransferController;
use App\Http\Controllers\Api\Admin\CommissionController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\WorkspaceController;
use App\Http\Controllers\Api\Admin\ReportController;

Route::middleware(['auth:sanctum'])->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware(['auth:sanctum'])
    ->name('api.profile.')
    ->group(function () {
        Route::get('/profile', [ProfileController::class, 'show'])->name('show');
        Route::get('/profile/sessions', [WorkspaceController::class,'sessions'])->middleware('role:admin,seller');
        Route::post('/profile/revoke', [WorkspaceController::class,'revoke'])->middleware('role:admin,seller');
        Route::put('/profile/password', [ProfileController::class, 'updatePassword'])->middleware('role:admin,seller')->name('password');
        Route::put('/profile', [ProfileController::class, 'update'])->name('update');
        Route::post('/profile/image', [ProfileController::class, 'updateImage'])->name('image.update');
    });

Route::middleware(['auth:sanctum'])
    ->prefix('addresses')
    ->name('api.addresses.')
    ->group(function () {
        Route::get('/', [UserAddressController::class, 'index'])->name('index');
        Route::post('/', [UserAddressController::class, 'store'])->name('store');
        Route::get('/{address}', [UserAddressController::class, 'show'])->whereNumber('address')->name('show');
        Route::put('/{address}', [UserAddressController::class, 'update'])->whereNumber('address')->name('update');
        Route::patch('/{address}/default', [UserAddressController::class, 'setDefault'])->whereNumber('address')->name('default');
        Route::delete('/{address}', [UserAddressController::class, 'destroy'])->whereNumber('address')->name('destroy');
    });

Route::middleware(['auth:sanctum', 'role:customer'])
    ->prefix('customer')
    ->name('api.customer.')
    ->group(function () {
        Route::get('/car-options', [CustomerUserCarController::class, 'options'])->name('cars.options');
        Route::get('/cars', [CustomerUserCarController::class, 'index'])->name('cars.index');
        Route::post('/cars', [CustomerUserCarController::class, 'store'])->name('cars.store');
        Route::post('/cars/{userCar}/image', [CustomerUserCarController::class, 'uploadImage'])
            ->whereNumber('userCar')->name('cars.image.upload');
        Route::get('/cars/{userCar}/image', [CustomerUserCarController::class, 'image'])
            ->whereNumber('userCar')->name('cars.image');
        Route::put('/cars/{userCar}', [CustomerUserCarController::class, 'update'])
            ->whereNumber('userCar')
            ->name('cars.update');
        Route::patch('/cars/{userCar}/active', [CustomerUserCarController::class, 'setActive'])
            ->whereNumber('userCar')
            ->name('cars.active');
        Route::delete('/cars/{userCar}', [CustomerUserCarController::class, 'destroy'])
            ->whereNumber('userCar')
            ->name('cars.destroy');
        Route::get('/cart', [CustomerCartController::class, 'show'])->name('cart.show');
        Route::post('/payments/simulate', [CustomerPaymentController::class, 'simulate'])->name('payments.simulate');
        Route::get('/payments/{payment}', [CustomerPaymentController::class, 'show'])
            ->whereNumber('payment')->name('payments.show');
        Route::post('/cart/items', [CustomerCartController::class, 'store'])->name('cart.items.store');
        Route::patch('/cart/items/{cartItem}', [CustomerCartController::class, 'update'])
            ->whereNumber('cartItem')
            ->name('cart.items.update');
        Route::delete('/cart/items/{cartItem}', [CustomerCartController::class, 'destroy'])
            ->whereNumber('cartItem')
            ->name('cart.items.destroy');
        Route::delete('/cart/items', [CustomerCartController::class, 'clear'])->name('cart.items.clear');
        Route::get('/orders', [CustomerOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{order}', [CustomerOrderController::class, 'show'])
            ->whereNumber('order')
            ->name('orders.show');
    });

Route::middleware(['auth:sanctum', 'role:admin'])
    ->prefix('admin')
    ->group(function () {
        Route::post('/logos/{type}/{id}', [WorkspaceController::class,'logo'])->whereIn('type',['stores','brands'])->whereNumber('id');
        Route::get('/models/{model}/variants', [WorkspaceController::class,'variants']);
        Route::post('/models/{model}/variants/{variant?}', [WorkspaceController::class,'saveVariant']);
        Route::get('/commissions', [CommissionController::class, 'index'])->name('api.admin.commissions.index');

        Route::get('/products/options', [AdminProductsController::class, 'options'])->name('api.admin.products.options');
        Route::get('/products', [AdminProductsController::class, 'index'])->name('api.admin.products.index');
        Route::post('/products', [AdminProductsController::class, 'store'])->name('api.admin.products.store');
        Route::patch('/products/bulk-status', [AdminProductsController::class, 'bulkUpdateStatus'])->name('api.admin.products.bulk-status');
        Route::delete('/products/bulk', [AdminProductsController::class, 'bulkDestroy'])->name('api.admin.products.bulk-destroy');
        Route::get('/products/{product}', [AdminProductsController::class, 'show'])->whereNumber('product')->name('api.admin.products.show');
        Route::put('/products/{product}', [AdminProductsController::class, 'update'])->whereNumber('product')->name('api.admin.products.update');
        Route::patch('/products/{product}', [AdminProductsController::class, 'update'])->whereNumber('product')->name('api.admin.products.patch');
        Route::patch('/products/{product}/status', [AdminProductsController::class, 'updateStatus'])->whereNumber('product')->name('api.admin.products.status');
        Route::delete('/products/{product}', [AdminProductsController::class, 'destroy'])->whereNumber('product')->name('api.admin.products.destroy');

        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::get('/dashboard/sales-overview', [DashboardController::class, 'salesOverview']);
        Route::get('/dashboard/orders-overview', [DashboardController::class, 'ordersOverview']);

        Route::get('/dashboard/AllOrdersByStatus', [DashboardController::class, 'Get_AllOrdersByStatus']);

        Route::get('/orders/getAllOrders', [OrdersController::class, 'GetAllOrders']);
        Route::get('/orders/summary', [ReportController::class, 'summary']);
        Route::get('/orders/{order}', [OrdersController::class, 'getOrderDetails'])
            ->whereNumber('order');
        Route::put('/orders/{order}', [OrdersController::class, 'updateOrder'])
            ->whereNumber('order');
        Route::delete('/orders/{order}', [OrdersController::class, 'deleteOrder'])
            ->whereNumber('order');

        Route::get('/users/getAllUsers', [UsersController::class, 'getAllUsers']);
        Route::get('/users/summary', [UsersController::class, 'getUserSummary']);
        Route::get('/users/{user}', [UsersController::class, 'getUserDetails'])
            ->whereNumber('user');
        Route::put('/users/{user}', [UsersController::class, 'updateUser'])
            ->whereNumber('user');
        Route::delete('/users/{user}', [UsersController::class, 'deleteUser'])
            ->whereNumber('user');

        Route::get('/sellers/getAllSellers', [SellersController::class, 'getAllSellers']);
        Route::patch('/sellers/{seller}/approve', [SellersController::class, 'approveSeller'])
            ->whereNumber('seller');
        Route::patch('/sellers/{seller}/activate', [SellersController::class, 'activateSeller'])
            ->whereNumber('seller');
        Route::patch('/sellers/{seller}/deactivate', [SellersController::class, 'deactivate'])->whereNumber('seller');
        Route::get('/sellers/counts', [SellersController::class, 'getSellerCounts']);

        Route::get('/sellers/{seller}/manufacturers', [SellerManufacturerController::class, 'index'])
            ->whereNumber('seller')
            ->name('api.admin.sellers.manufacturers.index');
        Route::put('/sellers/{seller}/manufacturers', [SellerManufacturerController::class, 'update'])
            ->whereNumber('seller')
            ->name('api.admin.sellers.manufacturers.update');

        Route::get('/car-brands/count', [AdminCarBrandController::class, 'getAllBrandCount']);
        Route::get('/car-brands/inactive', [AdminCarBrandController::class, 'getInactiveBrands']);
        Route::get('/car-brands/inactive/count', [AdminCarBrandController::class, 'getInactiveBrandCount']);
        Route::post('/car-brands/{brandId}/restore', [AdminCarBrandController::class, 'restoreBrand'])
            ->whereNumber('brandId');
        Route::get('/car-models/count', [AdminCarModelController::class, 'getAllModelCount']);

        Route::apiResource('car-brands', AdminCarBrandController::class)
            ->parameters(['car-brands' => 'carBrand']);
        Route::apiResource('car-models', AdminCarModelController::class)
            ->parameters(['car-models' => 'carModel']);

    });

Route::middleware(['auth:sanctum', 'role:seller'])
    ->prefix('seller')
    ->name('api.seller.')
    ->group(function () {
        Route::get('/transfers', [SellerTransferController::class, 'index'])->name('transfers.index');
        Route::get('/transfers/{transfer}', [SellerTransferController::class, 'show'])
            ->whereNumber('transfer')->name('transfers.show');
        Route::get('/dashboard', [SellerDashboardController::class, 'index'])->name('dashboard');
        Route::get('/orders', [SellerOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{sellerOrder}', [SellerOrderController::class, 'show'])
            ->whereNumber('sellerOrder')
            ->name('orders.show');
        Route::patch('/orders/{sellerOrder}/status', [SellerOrderController::class, 'updateStatus'])
            ->whereNumber('sellerOrder')
            ->name('orders.status');
        Route::get('/store', [SellerStoreController::class, 'show'])->name('store.show');
        Route::put('/store', [SellerStoreController::class, 'update'])->name('store.update');

        Route::get('/vehicle-options', [SellerProductController::class, 'vehicleOptions'])->name('vehicle-options');
        Route::post('/products/analyze-image', [SellerProductController::class, 'analyzeImage'])
            ->middleware('throttle:10,1')
            ->name('products.analyze-image');
        Route::get('/products', [SellerProductController::class, 'index'])->name('products.index');
        Route::post('/products', [SellerProductController::class, 'store'])->name('products.store');
        Route::get('/products/{product}', [SellerProductController::class, 'show'])->whereNumber('product')->name('products.show');
        Route::put('/products/{product}', [SellerProductController::class, 'update'])->whereNumber('product')->name('products.update');
        Route::patch('/products/{product}', [SellerProductController::class, 'update'])->whereNumber('product')->name('products.patch');
        Route::delete('/products/{product}', [SellerProductController::class, 'destroy'])->whereNumber('product')->name('products.destroy');
        Route::delete('/products/{product}/images/{image}', [SellerProductController::class, 'removeImage'])
            ->whereNumber('product')
            ->whereNumber('image')
            ->name('products.images.destroy');
    });

// Manager-prefixed compatibility routes for the seller workspace API.
Route::middleware(['auth:sanctum', 'role:seller'])
    ->prefix('manager')
    ->name('api.manager.')
    ->group(function () {
        Route::get('/orders', [SellerOrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{sellerOrder}', [SellerOrderController::class, 'show'])
            ->whereNumber('sellerOrder')
            ->name('orders.show');
        Route::patch('/orders/{sellerOrder}/status', [SellerOrderController::class, 'updateStatus'])
            ->whereNumber('sellerOrder')
            ->name('orders.status');
        Route::get('/store', [SellerStoreController::class, 'show'])->name('store.show');
        Route::put('/store', [SellerStoreController::class, 'update'])->name('store.update');
    });

Route::get('/vehicle-options', [CarBrandController::class, 'options']);

Route::apiResource('car-brands', CarBrandController::class)
    ->only(['index', 'show'])
    ->parameters(['car-brands' => 'carBrand']);

Route::get('/products', [PublicProductController::class, 'index'])
    ->name('api.products.index');
Route::post('/products/smart-search', SmartSearchController::class)
    ->middleware('throttle:20,1')
    ->name('api.products.smart-search');
Route::get('/products/{product}', [PublicProductController::class, 'show'])
    ->whereNumber('product')
    ->name('api.products.show');
