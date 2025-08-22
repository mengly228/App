// src/Layout.jsx
import React from 'react';
import {
  HomeIcon,
  CubeIcon,            
  ReceiptRefundIcon,       
  UsersIcon
} from '@heroicons/react/24/outline';

export default function Layout({ children }) {
  const menuItems = [
    { icon: HomeIcon, label: 'Dashboard' },
    { icon: CubeIcon, label: 'Products' },
    { icon: ReceiptRefundIcon, label: 'Orders' },
    { icon: UsersIcon, label: 'Users' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow flex flex-col">
        <div className="p-4 text-xl font-bold">MyAdmin</div>
        <nav className="flex-1">
          {menuItems.map(({ icon: Icon, label }) => (
            <a
              href="#"
              key={label}
              className="flex items-center p-4 hover:bg-gray-200"
            >
              <Icon className="h-6 w-6 mr-3 text-gray-600" />
              {label}
            </a>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-16 bg-white px-6 flex items-center justify-between shadow">
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-gray-200 rounded-full">
              🔔
            </button>
            <button className="p-2 hover:bg-gray-200 rounded-full">
              <img
                src="https://i.pravatar.cc/40"
                className="h-8 w-8 rounded-full"
                alt="User"
              />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
