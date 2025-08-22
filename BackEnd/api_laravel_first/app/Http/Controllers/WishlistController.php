<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\WishlistModel;
use Illuminate\Support\Facades\Auth;

class WishlistController extends Controller
{
    // ✅ Add product to wishlist
    public function addToWishlist(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
        ]);

        $userId = Auth::id();

        // Check if product already exists
        $existing = WishlistModel::where('user_id', $userId)
                                 ->where('product_id', $request->product_id)
                                 ->first();

        if ($existing) {
            return response()->json([
                'success' => false,
                'message' => 'Product is already in wishlist'
            ], 409);
        }

        $wishlist = WishlistModel::create([
            'user_id' => $userId,
            'product_id' => $request->product_id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Product added to wishlist',
            'data' => $wishlist
        ]);
    }

    // ✅ Get wishlist for logged-in user
    public function getWishlist()
    {
        $userId = Auth::id();

        $wishlists = WishlistModel::with('product')
                                  ->where('user_id', $userId)
                                  ->get();

        return response()->json([
            'success' => true,
            'data' => $wishlists
        ]);
    }

    // ✅ Remove product from wishlist
    public function removeFromWishlist($productId)
    {
        $userId = Auth::id();

        $wishlist = WishlistModel::where('user_id', $userId)
                                 ->where('product_id', $productId)
                                 ->first();

        if (!$wishlist) {
            return response()->json([
                'success' => false,
                'message' => 'Wishlist item not found'
            ], 404);
        }

        $wishlist->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product removed from wishlist'
        ]);
    }
}
