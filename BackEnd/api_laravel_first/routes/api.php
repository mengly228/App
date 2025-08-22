<?php

use App\Http\Controllers\ProductController;
use App\Http\Controllers\CategoriesController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\OrdersController;
use App\Http\Controllers\BannersController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\AuthenticationController;
use App\Http\Controllers\NotificationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;



Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Product Routes
Route::get('/get-all-products', [ProductController::class, 'getAllProducts']);
Route::get('/get-one-product/{id}',[ProductController::class, 'getOneProduct']);
Route::post('/add-product', [ProductController::class, 'addProduct']);
Route::delete('/delete-product/{id}', [ProductController::class, 'deleteProduct']);
Route::put('/update-product/{id}', [ProductController::class, 'updateProduct']);
Route::get('/searchByKeyword-product/search?q=keyword', [ProductController::class, 'searchProduct_byKeyword']);
Route::get('/searchByCategory-product/{id}', [ProductController::class, 'searchProduct_byCategory']);


// Category Routes
Route::get('/get-all-categories', [CategoriesController::class, 'getAllCategories']);
Route::get('/get-in-category/{id}', [CategoriesController::class, 'getInCategory']);
Route::post('/add-category', [CategoriesController::class, 'addCategory']);
Route::delete('/delete-category/{id}', [CategoriesController::class, 'deleteCategory']);
Route::put('/update-category/{id}', [CategoriesController::class, 'updateCategory']);


// Authentication Routes
Route::post('/register', [AuthenticationController::class, 'register']); 
Route::post('/login', [AuthenticationController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthenticationController::class, 'logout']);
    Route::get('/get-current-user-profile', [AuthenticationController::class, 'getCurrentUserProfile']);
    Route::put('/update-user-profile', [AuthenticationController::class, 'updateUserProfile']);
});
// Cart Routes
Route::post('/add-to-cart', [CartController::class, 'addToCart']);
Route::get('/get-cart', [CartController::class, 'getCarts']);
Route::delete('/remove-from-cart/{id}', [CartController::class, 'removeFrom']);
Route::put('/update-quantity-cart/{id}', [CartController::class, 'updateQuantityCart']);

// Wishlist Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/add-to-wishlist', [WishlistController::class, 'addToWishlist']);
    Route::get('/get-wishlist', [WishlistController::class, 'getWishlists']);
    Route::delete('/remove-from-wishlist/{id}', [WishlistController::class, 'removeFromWishlist']);
});


// Order Routes
Route::post('/place-order-details', [OrdersController::class, 'placeOrder']);
Route::get('/get-orders', [OrdersController::class, 'getOrders']);
Route::get('/get-order/{id}', [OrdersController::class, 'getOrder']);
Route::put('/update-order/{id}', [OrdersController::class, 'updateOrder']);
Route::delete('/cancel-order/{id}', [OrdersController::class, 'cancelOrder']);

// Notification Routes
// Route::get('/get-notifications', [ProductController::class, 'getNotifications']);
// Route::delete('/delete-notification/{id}', [ProductController::class, 'deleteNotification']);

// Banner Routes
Route::get('/get-banners', [BannersController::class, 'getBanners']);

  

