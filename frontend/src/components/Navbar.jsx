import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  LogOut,
  Package,
  ShieldCheck,
  ChevronDown,
  Languages,
  Search,
  ArrowRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchCategory, setSearchCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const { itemCount, setDrawerOpen } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory !== 'all') params.set('category', searchCategory);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    const qs = params.toString();
    setSearchOpen(false);
    navigate(qs ? `/products?${qs}` : '/products');
  };

  const navItems = [
    { label: t.nav.home, to: '/' },
    { label: t.nav.products, to: '/products' },
    { label: t.nav.manufacturing, to: '/manufacturing' },
    { label: t.nav.about, to: '/about' },
    { label: t.nav.gallery, to: '/gallery' },
    { label: t.nav.reviews, to: '/reviews' },
    { label: t.nav.contact, to: '/contact' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-wood-200/80 bg-white/95 shadow-soft backdrop-blur-md'
          : 'bg-white/95 backdrop-blur-md border-b border-forest-900/5'
      }`}
    >
      <div className="flex h-16 sm:h-20 w-full items-center justify-between gap-2 px-3 sm:px-5 lg:px-8">
        <Link to="/" aria-label="ARUVAPETTI Home" className="min-w-0 shrink">
          <BrandLogo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center justify-center gap-0.5 2xl:gap-1.5 xl:flex min-w-0">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-2.5 2xl:px-3.5 py-2 text-[12px] 2xl:text-[13px] font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-forest-800 text-cream-50 shadow-xs'
                    : 'text-forest-950/80 hover:bg-forest-50 hover:text-forest-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 2xl:gap-2">
          {/* Search Icon Toggle */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition ${
              searchOpen
                ? 'border-forest-800 bg-forest-800 text-cream-50'
                : 'border-wood-200 bg-white text-forest-900 hover:border-forest-700 hover:bg-forest-50'
            }`}
            aria-label="Search Products"
            title={lang === 'ta' ? 'தேடுக' : 'Search Products'}
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Language Selector (Tamil / English) */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex h-8 sm:h-9 items-center gap-1 whitespace-nowrap rounded-full border border-wood-200 bg-white px-2 sm:px-2.5 2xl:px-3 text-[11px] sm:text-xs font-semibold text-forest-900 transition hover:border-forest-700 hover:bg-forest-50"
            title="Switch Language (தமிழ் / English)"
          >
            <Languages className="h-3.5 w-3.5 text-forest-700" />
            <span className="sm:hidden">{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
            <span className="hidden sm:inline">{lang === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setDrawerOpen(true);
            }}
            className="relative inline-flex h-8 sm:h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-wood-200 bg-white px-2 sm:px-2.5 2xl:px-3 text-xs font-semibold text-forest-900 transition hover:border-forest-700 hover:bg-forest-50"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="h-4 w-4 text-forest-800" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {itemCount > 0 && (
              <span className="flex h-4 min-w-[16px] sm:h-5 sm:min-w-[20px] items-center justify-center rounded-full bg-gold-400 px-1 sm:px-1.5 text-[10px] sm:text-[11px] font-bold text-forest-950">
                {itemCount}
              </span>
            )}
          </button>

          {/* Login / Account */}
          {isAuthenticated ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-wood-200 bg-white px-3 text-xs font-semibold text-forest-900 transition hover:border-forest-700"
              >
                <User className="h-3.5 w-3.5 text-forest-700" />
                <span className="max-w-[90px] truncate">{user?.name?.split(' ')[0]}</span>
                <ChevronDown className="h-3.5 w-3.5 text-wood-500" />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-wood-200 bg-white p-2 shadow-elevated"
                  >
                    <div className="border-b border-wood-100 px-3 py-2">
                      <p className="truncate text-xs font-semibold text-forest-950">{user?.name}</p>
                      <p className="truncate text-[11px] text-wood-500">{user?.email}</p>
                    </div>
                    <Link
                      to="/account"
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 hover:bg-forest-50"
                    >
                      <User className="h-4 w-4 text-forest-700" />
                      {t.nav.myAccount}
                    </Link>
                    <Link
                      to="/my-orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 hover:bg-forest-50"
                    >
                      <Package className="h-4 w-4 text-forest-700" />
                      {t.nav.myOrders}
                    </Link>
                    <Link
                      to="/track-order"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 hover:bg-forest-50"
                    >
                      <Package className="h-4 w-4 text-forest-700" />
                      {t.nav.trackOrder}
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-forest-900 hover:bg-gold-50"
                      >
                        <ShieldCheck className="h-4 w-4 text-gold-600" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {t.nav.logout}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-wood-200 bg-white px-3 text-xs font-semibold text-forest-900 transition hover:border-forest-700 hover:bg-forest-50 sm:inline-flex"
            >
              <User className="h-3.5 w-3.5 text-forest-700" />
              {t.nav.login}
            </Link>
          )}

          {/* Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMobileOpen((prev) => !prev);
            }}
            className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-wood-200 bg-white text-forest-900 xl:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Navbar Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-wood-200/80 bg-cream-50/95 backdrop-blur-md"
          >
            <form
              onSubmit={handleNavSearch}
              className="mx-auto flex w-full max-w-4xl flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center"
            >
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                aria-label="Category"
                className="rounded-xl border border-wood-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-700/20"
              >
                <option value="all">{lang === 'ta' ? 'அனைத்து 4 வகைகள்' : 'All 4 Products'}</option>
                <option value="aruvapetti">Aruvapetti (அருவாப்பெட்டி)</option>
                <option value="palakathi">Palakathi (பாளைக்கத்தி)</option>
                <option value="aruval-kathi">Aruval Kathi (அருவாள் கத்தி)</option>
                <option value="belts">Belts (பெல்ட்கள்)</option>
              </select>

              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wood-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    lang === 'ta'
                      ? 'அருவாப்பெட்டி, பாளைக்கத்தி, பெல்ட் தேடுக...'
                      : 'Search Aruvapetti, Palakathi, Aruval Kathi, Belts...'
                  }
                  className="input-field py-2.5 pl-10"
                />
              </div>

              <button type="submit" className="btn-primary shrink-0 rounded-xl px-5 py-2.5 text-xs">
                {lang === 'ta' ? 'தேடு' : 'Search'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 sm:top-20 bottom-0 z-40 flex h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] w-full flex-col justify-between overflow-y-auto border-t border-wood-200 bg-cream-50 px-5 py-6 xl:hidden"
          >
            <div className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition ${
                      isActive
                        ? 'bg-forest-800 text-cream-50 shadow-soft'
                        : 'text-forest-950 hover:bg-white'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 opacity-50" />
                </NavLink>
              ))}
              <NavLink
                to="/wholesale"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition ${
                    isActive
                      ? 'bg-forest-800 text-cream-50 shadow-soft'
                      : 'text-forest-950 hover:bg-white'
                  }`
                }
              >
                <span>{t.nav.wholesale}</span>
                <ArrowRight className="h-4 w-4 opacity-50" />
              </NavLink>
              <NavLink
                to="/track-order"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold transition ${
                    isActive
                      ? 'bg-forest-800 text-cream-50 shadow-soft'
                      : 'text-forest-950 hover:bg-white'
                  }`
                }
              >
                <span>{t.nav.trackOrder}</span>
                <ArrowRight className="h-4 w-4 opacity-50" />
              </NavLink>
            </div>

            <div className="mt-6 space-y-3 border-t border-wood-200 pt-5">
              {isAuthenticated ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline w-full py-3 text-xs"
                  >
                    {t.nav.myAccount}
                  </Link>
                  <Link
                    to="/my-orders"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline w-full py-3 text-xs"
                  >
                    {t.nav.myOrders}
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="btn-gold col-span-2 w-full py-3 text-xs"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-outline col-span-2 w-full border-red-200 py-3 text-xs text-red-700"
                  >
                    {t.nav.logout}
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full py-3.5 text-sm"
                >
                  <User className="h-4 w-4" />
                  {t.nav.login}
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
