import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  CubeIcon,            
  ReceiptRefundIcon,       
  UsersIcon
} from '@heroicons/react/24/outline';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const navItems = [
    { icon: HomeIcon, label: 'Dashboard', path: '/' },
    { icon: CubeIcon, label: 'Products', path: '/products' },
    { icon: ReceiptRefundIcon, label: 'Orders', path: '/orders' },
    { icon: UsersIcon, label: 'Users', path: '/users' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow flex flex-col">
        <div className="p-4 text-xl font-bold">Admin Panel</div>
        <nav className="flex-1">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center p-4 hover:bg-gray-200 ${pathname === item.path ? 'bg-gray-200' : ''}`}
            >
              <item.icon className="h-6 w-6 mr-3 text-gray-600" />
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white px-6 flex items-center justify-between shadow">
          <input t/>
          <div className="flex items-center space-x-4">
            <button className="p-2 hover:bg-gray-200 rounded-full">🔔</button>
            <img src="https://i.pravatar.cc/40" className="h-8 w-8 rounded-full" alt="User" />
          </div>
        </header>
        <main className="p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}