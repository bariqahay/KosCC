import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();

  const isActive = (path) => location.pathname.startsWith(path);

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
    { label: 'Kamar', path: '/admin/rooms', icon: '🛏️' },
    { label: 'Penghuni', path: '/admin/tenants', icon: '👥' },
    { label: 'Pembayaran', path: '/admin/payments', icon: '💰' },
    { label: 'Komplain', path: '/admin/complaints', icon: '🔧' }
  ];

  return (
    <div className="w-64 bg-slate-900 text-white h-screen sticky top-0 shadow-lg">
      <div className="p-6">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block px-6 py-3 border-l-4 transition ${
              isActive(item.path)
                ? 'bg-primary border-primary text-white'
                : 'border-transparent hover:bg-slate-800'
            }`}
          >
            <span className="mr-3">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
