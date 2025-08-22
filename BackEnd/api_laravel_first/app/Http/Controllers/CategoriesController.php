<?php
namespace App\Http\Controllers;
use App\Models\CategoriesModel;
use Illuminate\Http\Request;



class CategoriesController extends Controller
{
    
    public function getAllCategories()
    {
        $categories = CategoriesModel::all();
        return response(['data' => $categories]);
    }
    public function getInCategory($id)
    {
        $categories = CategoriesModel::find($id);
        return response(['data' => $categories]);
    }
    public function addCategory(Request $request)
    {
        $category = CategoriesModel::create($request->all());
        return response(['data' => $category], 201);
    }
    public function deleteCategory($id)
    {
        $category = CategoriesModel::find($id);
        if ($category) {
            $category->delete();
            return response(['message' => 'Category deleted successfully']);
        }
        return response(['message' => 'Category not found'], 404);
    }
    public function updateCategory(Request $request, $id)
{
    $category = CategoriesModel::find($id);
    if (!$category) {
        return response()->json(['success' => false, 'message' => 'Category not found'], 404);
    }

    $category->name = $request->name;
    $category->description = $request->description;
    $category->save();

    return response()->json(['success' => true, 'data' => $category]);
}

}