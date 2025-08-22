import React, { useEffect, useState } from "react";
import api from "../utils/api"; // Your Laravel API helper

const ORDER_STATUSES = ["all", "pending", "paid", "shipped", "delivered", "cancelled"];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");
  const [searchName, setSearchName] = useState("");

  // Load Orders from Laravel API
  useEffect(() => {
    api.get("/get-orders")
      .then((res) => {
        console.log("✅ Orders API Response:", res.data);
        setOrders(res.data.data); // ✅ Use .data.data
        setFilteredOrders(res.data.data);
      })
      .catch((err) => {
        console.error("❌ Failed to fetch orders:", err);
      });
  }, []);

  // Filtering logic
  useEffect(() => {
    let filtered = [...orders];

    if (selectedStatus !== "all") {
      filtered = filtered.filter((order) => order.status === selectedStatus);
    }

    if (selectedDate) {
      filtered = filtered.filter((order) => {
        const orderDate = new Date(order.created_at).toISOString().split("T")[0];
        return orderDate === selectedDate;
      });
    }

    if (searchName.trim()) {
      filtered = filtered.filter((order) =>
        order.user_id?.toString().includes(searchName) // You can adjust to fetch real user name
      );
    }

    setFilteredOrders(filtered);
  }, [selectedStatus, selectedDate, searchName, orders]);

  const handleTodayOrders = () => {
    const today = new Date().toISOString().split("T")[0];
    setSelectedDate(today);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Orders</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6 items-end">
        <div>
          <label className="block font-semibold mb-1">Search by User ID</label>
          <input
            type="text"
            placeholder="Enter user ID..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="border p-2 rounded"
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-1">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border p-2 rounded"
          />
        </div>

        <button
          onClick={handleTodayOrders}
          className="bg-blue-500 text-white px-4 py-2 rounded h-[42px]"
        >
          Today Orders
        </button>

        <button
          onClick={() => {
            setSelectedDate("");
            setSelectedStatus("all");
            setSearchName("");
          }}
          className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded h-[42px]"
        >
          Clear Filters
        </button>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              onClick={() => {
                setSelectedOrder(order);
                setIsModalOpen(true);
              }}
              className="cursor-pointer border p-4 rounded shadow hover:bg-gray-100 transition"
            >
              <div className="flex justify-between">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p>User ID: {order.user_id}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${Number(order.total_price).toFixed(2)}</p>
                  <p className="capitalize">{order.status}</p>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                {new Date(order.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Order Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-lg">
            <h2 className="text-xl font-bold mb-4">
              Order #{selectedOrder.id} Details
            </h2>

            <div className="border-b pb-2 mb-3">
              <p><strong>User ID:</strong> {selectedOrder.user_id}</p>
              <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
              <p><strong>Status:</strong> {selectedOrder.status}</p>
            </div>

            <p className="font-semibold mb-3">
              Total: ${Number(selectedOrder.total_price).toFixed(2)}
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
