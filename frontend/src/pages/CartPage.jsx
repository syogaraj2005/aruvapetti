import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency, resolveImageUrl } from '../services/api';

export default function CartPage() {
  const {
    items,
    subtotal,
    deliveryCharge,
    totalAmount,
    amountToFreeDelivery,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="bg-cream-100 py-20 text-center">
        <div className="container-brand max-w-lg">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-forest-800 shadow-soft">
            <ShoppingBag className="h-9 w-9" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold text-forest-950">
            Your Shopping Cart is Empty
          </h1>
          <Link to="/products" className="btn-primary mt-6">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-wood-200 pb-6">
          <h1 className="font-display text-3xl font-bold text-forest-950">Shopping Cart</h1>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-red-700 hover:underline"
          >
            Clear Cart
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="card-surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
              >
                <img
                  src={resolveImageUrl(item.image)}
                  alt={item.name}
                  className="h-24 w-28 rounded-2xl object-cover bg-cream-100"
                />
                <div className="flex-1">
                  <Link
                    to={`/products/${item.slug || item.productId}`}
                    className="font-display text-lg font-bold text-forest-950 hover:text-forest-700"
                  >
                    {item.name} ({item.tamilName})
                  </Link>
                  {item.size && <p className="text-xs text-wood-600">Size: {item.size}</p>}
                  <p className="mt-1 text-sm font-semibold text-forest-900">
                    Unit Price: {formatCurrency(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="inline-flex items-center rounded-full border border-wood-200 bg-cream-50">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.size, Math.max(1, item.quantity - 1))
                      }
                      className="px-3 py-1.5 text-forest-900"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[28px] text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                      className="px-3 py-1.5 text-forest-900"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="min-w-[85px] text-right text-base font-bold text-forest-950">
                    {formatCurrency(item.price * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.size)}
                    className="rounded-full p-2 text-wood-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="card-surface sticky top-24 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-forest-950">Order Summary</h2>
              {amountToFreeDelivery > 0 && (
                <div className="rounded-xl bg-forest-50 p-3 text-xs text-forest-800">
                  Add {formatCurrency(amountToFreeDelivery)} more for free delivery.
                </div>
              )}
              <div className="space-y-2 border-t border-wood-100 pt-4 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span className="font-semibold">
                    {deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-wood-200 pt-3 text-base font-bold text-forest-950">
                  <span>Grand Total</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>
              <Link to="/checkout" className="btn-primary w-full py-3.5">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products" className="btn-outline w-full py-3 text-xs">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
