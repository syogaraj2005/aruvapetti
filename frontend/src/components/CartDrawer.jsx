import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatCurrency, resolveImageUrl } from '../services/api';

export default function CartDrawer() {
  const {
    items,
    subtotal,
    deliveryCharge,
    totalAmount,
    amountToFreeDelivery,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const { lang } = useLanguage();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-forest-950/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-cream-50 shadow-elevated"
          >
            <div className="flex items-center justify-between border-b border-wood-200 px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-forest-800" />
                <h3 className="font-display text-lg font-bold text-forest-950">
                  {lang === 'ta' ? 'உங்கள் கூடை' : 'Shopping Cart'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-2 text-wood-600 hover:bg-wood-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-forest-50 text-forest-800">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <p className="mt-4 font-display text-lg font-semibold text-forest-950">
                  {lang === 'ta' ? 'உங்கள் கூடை காலியாக உள்ளது' : 'Your cart is empty'}
                </p>
                <Link
                  to="/products"
                  onClick={() => setDrawerOpen(false)}
                  className="btn-primary mt-6"
                >
                  {lang === 'ta' ? 'தயாரிப்புகளைப் பார்க்க' : 'Explore Products'}
                </Link>
              </div>
            ) : (
              <>
                {amountToFreeDelivery > 0 ? (
                  <div className="bg-forest-50 px-6 py-2.5 text-xs font-medium text-forest-800">
                    Add {formatCurrency(amountToFreeDelivery)} more for free delivery.
                  </div>
                ) : (
                  <div className="bg-gold-100 px-6 py-2.5 text-xs font-semibold text-forest-950">
                    Free delivery unlocked!
                  </div>
                )}

                <div className="flex-1 space-y-3 overflow-y-auto px-6 py-5">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="flex gap-3.5 rounded-2xl border border-wood-200 bg-white p-3.5"
                    >
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.name}
                        className="h-20 w-20 rounded-xl object-cover bg-cream-100"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/products/${item.slug || item.productId}`}
                              onClick={() => setDrawerOpen(false)}
                              className="text-sm font-bold text-forest-950 hover:text-forest-700"
                            >
                              {lang === 'ta' ? item.tamilName || item.name : item.name}
                            </Link>
                            {item.size && (
                              <p className="text-[11px] text-wood-500">Size: {item.size}</p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size)}
                            className="text-wood-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-wood-200 bg-cream-50">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.size,
                                  Math.max(1, item.quantity - 1)
                                )
                              }
                              className="px-2.5 py-1 text-forest-900"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-2 text-xs font-bold text-forest-950">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.size, item.quantity + 1)
                              }
                              className="px-2.5 py-1 text-forest-900"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-forest-950">
                            {formatCurrency(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-wood-200 bg-white px-6 py-5 space-y-3">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-wood-600">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-wood-600">
                      <span>Delivery</span>
                      <span>{deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between border-t border-wood-100 pt-2 text-base font-bold text-forest-950">
                      <span>Grand Total</span>
                      <span>{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <Link
                      to="/cart"
                      onClick={() => setDrawerOpen(false)}
                      className="btn-outline w-full py-2.5 text-xs"
                    >
                      View Cart
                    </Link>
                    <Link
                      to="/checkout"
                      onClick={() => setDrawerOpen(false)}
                      className="btn-primary w-full py-2.5 text-xs"
                    >
                      Checkout
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
