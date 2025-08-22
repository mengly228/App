<?php
namespace App\Http\Controllers;
use App\Models\CartModel;
use Illuminate\Http\Request;


class CartController extends Controller
{
    public function getCarts()
    {
        $cartItems = CartModel::all();
        return response(['data' => $cartItems]);
    }

    public function getCartItem($id)
    {
        $cartItem = CartModel::find($id);
        return response(['data' => $cartItem]);
    }
    public function addToCart(Request $request)
    {
        $cartItem = CartModel::create($request->all());
        return response(['data' => $cartItem]);
    }
    public function removeFrom($id)
    {
        $cartItem = CartModel::find($id);
        if ($cartItem) {
            $cartItem->delete();
            return response(['message' => 'Item removed from cart successfully']);
        }
        return response(['message' => 'Item not found'], 404);
    }
    public function updateQuantityCart(Request $request, $id)
    {
        $cartItem = CartModel::find($id);
        if ($cartItem) {
            $cartItem->update($request->all());
            return response(['data' => $cartItem]);
        }
        return response(['message' => 'Item not found'], 404);
    }

}