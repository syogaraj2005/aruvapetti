import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Boxes,
  MessageSquareQuote,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Products & Pricing', to: '/admin/products', icon: Package },
    { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
    { label: 'Customers', to: '/admin/customers', icon: Users },
    { label: 'Wholesale Enquiries', to: '/admin/wholesale', icon: Boxes },
    { label: 'Reviews', to: '/admin/reviews', icon: MessageSquareQuote },
    { label: 'Contact Inbox', to: '/admin/contacts', icon: Mail },
    { label: 'Website Settings', to: '/admin/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex min-h-screen bg-cream-100">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col bg-forest-950 text-cream-100 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-forest-800 px-6 py-5">
          <BrandLogo light />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-cream-200 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-4 py-6">
          {links.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gold-400 text-forest-950 font-semibold shadow-soft'
                    : 'text-cream-200/80 hover:bg-forest-900 hover:text-cream-50'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-forest-800 p-4 space-y-2">
          <div className="rounded-xl bg-forest-900/70 px-3 py-2.5 text-xs">
            <p className="truncate font-semibold text-cream-50">{user?.name}</p>
            <p className="truncate text-cream-200/60">{user?.email}</p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-gold-300 hover:bg-forest-900"
          >
            <ExternalLink className="h-4 w-4" />
            View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-wood-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-wood-200 p-2 text-forest-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-forest-950">
              ARUVAPETTI Admin Dashboard
            </span>
          </div>
          <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-800">
            Administrator
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
