<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Public\ProfileController;
use App\Http\Controllers\Public\LandingPageController;
use Illuminate\Http\Request;
use App\Http\Controllers\Shop\CheckoutController;

Route::get('/', [LandingPageController::class, 'index'])->name('home');

Route::get('/shop-pages', fn () => app()->isLocal() ? view('shop.pages.index') : abort(404))->name('shop.pages.index');
Route::prefix('shop')->name('shop.')->group(function () {
    Route::get('/', fn () => view('shop.home'))->name('home');
    // Keep legacy shop URLs, but send them to the single functional auth pages.
    Route::get('/login', fn () => redirect('/login'))->name('auth.login');
    Route::get('/register', fn () => redirect('/register'))->name('auth.register');
    Route::get('/password/forgot', fn () => view('shop.auth.forgot-password'))->name('auth.forgot');
    Route::get('/password/reset', fn () => view('shop.auth.reset-password'))->name('auth.reset');
    Route::get('/verify-email', fn () => view('shop.auth.verify-email'))->name('auth.verify');
    Route::get('/garage', fn () => view('shop.garage.index'))->name('garage');
    Route::get('/garage/add', fn () => view('shop.garage.create'))->name('garage.create');
    Route::get('/search', fn () => view('shop.catalog.index'))->name('search');
    Route::get('/products/{slug}/reviews', fn (string $slug) => view('shop.reviews.index', compact('slug')))->name('reviews');
    Route::get('/products/{slug}', fn (string $slug) => view('shop.products.show', compact('slug')))->name('product');
    Route::get('/cart', fn () => view('shop.cart.index'))->name('cart');
    Route::middleware(['auth', 'role:customer'])->group(function () {
        Route::get('/checkout', fn () => view('shop.checkout.index'))->name('checkout');
        Route::get('/checkout/state', [CheckoutController::class, 'state'])->name('checkout.state');
        Route::post('/checkout/advance', [CheckoutController::class, 'advance'])->name('checkout.advance');
        Route::post('/checkout/pay', [CheckoutController::class, 'pay'])->name('checkout.pay');
    });
    Route::get('/order-confirmation', fn () => view('shop.orders.confirmation'))->name('orders.confirmation');
    Route::get('/orders', fn () => view('shop.orders.index'))->name('orders');
    Route::get('/orders/{number}', fn (string $number) => view('shop.orders.show', compact('number')))->name('orders.show');
    Route::get('/profile', fn () => view('shop.account.profile'))->name('profile');
    Route::get('/settings', fn () => view('shop.account.settings'))->name('settings');
    Route::get('/addresses', fn () => view('shop.account.addresses'))->name('addresses');
    Route::get('/addresses/create', fn () => view('shop.account.address-form'))->name('addresses.create');
    Route::get('/compare', fn () => view('shop.extras.compare'))->name('compare');
    Route::get('/wishlist', fn () => view('shop.extras.wishlist'))->name('wishlist');
    Route::get('/reminders', fn () => view('shop.extras.reminders'))->name('reminders');
    Route::get('/service-history', fn () => view('shop.extras.service-history'))->name('service-history');
    Route::get('/help', fn () => view('shop.extras.help'))->name('help');
    Route::get('/notifications', fn () => view('shop.extras.notifications'))->name('notifications');
    Route::get('/sellers/{slug}', fn (string $slug) => view('shop.sellers.show', compact('slug')))->name('seller');
    Route::get('/legal/terms', fn () => view('shop.legal.terms'))->name('legal.terms');
    Route::get('/legal/privacy', fn () => view('shop.legal.privacy'))->name('legal.privacy');
    Route::get('/legal/returns', fn () => view('shop.legal.returns'))->name('legal.returns');
    Route::get('/legal/shipping', fn () => view('shop.legal.shipping'))->name('legal.shipping');
    Route::get('/about', fn () => view('shop.legal.about'))->name('about');
    Route::get('/errors/{code}', fn (string $code) => in_array($code, ['401','403','404','419','500'], true) ? view('shop.errors.show', compact('code')) : abort(404))->where('code', '401|403|404|419|500')->name('errors.show');
});

Route::middleware('auth')->get('/dashboard', function (Request $request) {
    return match ($request->user()->role) {
        'seller' => redirect()->route('seller.dashboard'),
        'admin' => redirect()->route('admin.dashboard'),
        'customer' => redirect()->route('home'),
        default => abort(403, 'Forbidden'),
    };
})->name('dashboard');

Route::middleware(['auth', 'role:seller'])
    ->prefix('seller')
    ->name('seller.')
    ->group(function () {
        Route::get('/dashboard', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/overview'))->name('dashboard');
        Route::get('/products', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/products'))->name('products.index');
        Route::get('/orders', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/orders'))->name('orders.index');
        Route::get('/orders/{sellerOrder}', fn (string $sellerOrder) => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/orders/'.$sellerOrder))->whereNumber('sellerOrder')->name('orders.show');
        Route::get('/store-settings', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/store-settings'))->name('store.edit');
        Route::get('/profile', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/profile'))->name('profile');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::get('/settings', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/seller/settings'))->name('settings');
        Route::put('/settings/password', [ProfileController::class, 'updatePassword'])->name('settings.password.update');
    });

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/dashboard'))->name('dashboard');
        Route::get('/orders', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/orders'))->name('orders.index');
        Route::get('/users', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/users'))->name('users.index');
        Route::get('/catalog', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/brands'))->name('catalog.index');
        Route::get('/products', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/products'))->name('products.index');
        Route::get('/sellers', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/sellers'))->name('sellers.index');
        Route::get('/profile', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/profile'))->name('profile');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::get('/settings', fn () => redirect()->away(rtrim(config('app.frontend_url'), '/').'/admin/settings'))->name('settings');
        Route::put('/settings/password', [ProfileController::class, 'updatePassword'])->name('settings.password.update');
    });
require __DIR__.'/auth.php';
