import React from 'react';

export default function Dashboard() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-blue-500 text-white p-4 rounded-lg shadow">
          <h2 className="text-lg">Total Products</h2>
          <p className="text-2xl font-bold">120</p>
        </div>
        <div className="bg-green-500 text-white p-4 rounded-lg shadow">
          <h2 className="text-lg">Total Users</h2>
          <p className="text-2xl font-bold">45</p>
        </div>
        <div className="bg-purple-500 text-white p-4 rounded-lg shadow">
          <h2 className="text-lg">Total Orders</h2>
          <p className="text-2xl font-bold">87</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <ul className="space-y-3">
          <li className="border-b pb-2">User <strong>John Doe</strong> placed an order.</li>
          <li className="border-b pb-2">New product <strong>Wireless Headphones</strong> added.</li>
          <li className="border-b pb-2">Order #102 shipped to <strong>Jane Smith</strong>.</li>
          <li>New user <strong>Mark Lee</strong> registered.</li>
        </ul>
      </div>
    </div>
  );
}
