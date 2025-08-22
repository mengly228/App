<?php

namespace App\Http\Controllers;

use App\Models\ProductModel;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function getAllProducts()
    {
        $product = ProductModel::all();
        return response(['data'=> $product]);
    }   

    public function getOneProduct($id)
    {
        $product = ProductModel::find($id);
        return response(['data'=> $product]);
    }
    public function addProduct(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'price' => 'required|numeric|min:0',
                'stock_quantity' => 'required|integer|min:0',
                'category_id' => 'nullable|integer|exists:categories,id',
                'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            ]);

            // Handle image upload
            if ($request->hasFile('image')) {
                $imagePath = $request->file('image')->store('products', 'public');
                $validated['image_url'] = asset('storage/' . $imagePath);
            }

            $product = ProductModel::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Product added successfully',
                'data' => $product
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to add product: ' . $e->getMessage()
            ], 500);
        }
    }


    public function deleteProduct($id)
    {
        $product = ProductModel::find($id);

        if (!$product) {
            return response()->json(['success' => false, 'message' => 'Product not found'], 404);
        }

        // ✅ Delete image if exists
        if ($product->image_url && str_contains($product->image_url, '/storage/products/')) {
            $imagePath = str_replace(asset('storage') . '/', '', $product->image_url);
            $imageFullPath = storage_path('app/public/' . $imagePath);
            if (file_exists($imageFullPath)) {
                @unlink($imageFullPath);
            }
        }

        // ✅ Delete product record
        $product->delete();

        return response()->json(['success' => true, 'message' => 'Product deleted successfully']);
    }


    
    public function updateProduct(Request $request, $id)
    {
        $product = ProductModel::find($id);

        if (!$product) {
            return response()->json(['message' => 'Product not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'stock_quantity' => 'sometimes|integer|min:0',
            'category_id' => 'sometimes|integer|exists:categories,id',
            'image' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($product->image_url && str_contains($product->image_url, '/storage/products/')) {
                $oldImagePath = str_replace(asset('storage') . '/', '', $product->image_url);
                $oldImageFullPath = storage_path('app/public/' . $oldImagePath);
                if (file_exists($oldImageFullPath)) {
                    @unlink($oldImageFullPath);
                }
            }

            // Store new image
            $imagePath = $request->file('image')->store('products', 'public');
            $validated['image_url'] = asset('storage/' . $imagePath);
        }

        $product->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'data' => $product
        ]);
    }


    public function searchProduct_byKeyword(Request $request)
    {
        $keyword = $request->query('q');
        $products = ProductModel::where('name', 'LIKE', "%{$keyword}%")->get();
        return response(['data' => $products]);
    }
    public function searchProduct_byCategory($id)
    {
        $products = ProductModel::where('category_id', $id)->get();
        return response(['data' => $products]);
    }
}
