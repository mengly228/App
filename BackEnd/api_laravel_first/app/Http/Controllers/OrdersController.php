<?php
namespace App\Http\Controllers;
use App\Models\OrdersModel;
use Illuminate\Http\Request;
class OrdersController extends Controller
{
    public function getOrders()
    {
        $orders = OrdersModel::all();
        return response(['data' => $orders]);
    }
    public function getOrder($id)
    {
        $order = OrdersModel::findOrFail($id);
        return response(['data' => $order]);
    }
    public function placeOrder(Request $request)
    {
        $order = OrdersModel::create($request->all());
        return response(['data' => $order], 201);
    }
    public function updateOrder(Request $request, $id)
    {
        $order = OrdersModel::findOrFail($id);
        $order->update($request->all());
        return response(['data' => $order]);
    }
    public function cancelOrder($id)
    {
        $order = OrdersModel::findOrFail($id);
        $order->delete();
        return response(['message' => 'Order cancelled successfully']);
    }
}