import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Banknote, Smartphone, CreditCard, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency, resolveImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { items, subtotal, deliveryCharge, totalAmount, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    houseNumber: '',
    street: '',
    villageTown: '',
    district: '',
    state: 'Tamil Nadu',
    pincode: '',
    paymentMethod: 'Cash on Delivery',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Test Mode Payment Modal state for UPI / Online Payment Gateway
  const [gatewayModal, setGatewayModal] = useState(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((p) => ({
        ...p,
        fullName: p.fullName || user.name || '',
        mobile: p.mobile || user.mobile || '',
        email: p.email || user.email || '',
      }));
    }
  }, [user]);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (!/^[0-9+\-\s]{10,15}$/.test(form.mobile.trim())) next.mobile = 'Valid mobile number required';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Valid email required';
    if (!form.houseNumber.trim()) next.houseNumber = 'House number required';
    if (!form.street.trim()) next.street = 'Street required';
    if (!form.villageTown.trim()) next.villageTown = 'Village / Town required';
    if (!form.district.trim()) next.district = 'District required';
    if (!form.state.trim()) next.state = 'State required';
    if (!/^\d{6}$/.test(form.pincode.trim())) next.pincode = '6-digit pincode required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please check the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerDetails: {
          fullName: form.fullName.trim(),
          mobile: form.mobile.trim(),
          email: form.email.trim(),
          houseNumber: form.houseNumber.trim(),
          street: form.street.trim(),
          villageTown: form.villageTown.trim(),
          district: form.district.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          size: i.size,
          quantity: i.quantity,
        })),
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim(),
      };

      const { data } = await api.post('/orders', payload);
      const createdOrder = data.order;

      if (form.paymentMethod === 'Cash on Delivery') {
        clearCart();
        toast.success(`Order ${createdOrder.orderId} placed!`);
        navigate(`/order-confirmation/${createdOrder.orderId}`, {
          state: { order: createdOrder },
        });
        return;
      }

      // Initialize Test-Mode Payment Gateway order
      const payRes = await api.post('/payments/create', { orderId: createdOrder.orderId });
      setGatewayModal({
        order: createdOrder,
        paymentOrder: payRes.data.paymentOrder,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthorizeTestPayment = async () => {
    if (!gatewayModal) return;
    setVerifyingPayment(true);
    try {
      const { data } = await api.post('/payments/verify', {
        orderId: gatewayModal.order.orderId,
        gatewayOrderId: gatewayModal.paymentOrder.gatewayOrderId,
        simulateTestCheckout: true,
      });
      clearCart();
      toast.success('Payment verified! Order confirmed.');
      navigate(`/order-confirmation/${data.order.orderId}`, {
        state: { order: data.order },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment verification failed.');
    } finally {
      setVerifyingPayment(false);
    }
  };

  if (items.length === 0 && !gatewayModal) {
    return (
      <div className="container-brand py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-forest-950">Your cart is empty</h1>
        <Link to="/products" className="btn-primary mt-6">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-forest-950">Checkout</h1>
            <p className="mt-1 text-sm text-wood-600">
              {isAuthenticated
                ? `Signed in as ${user.name}`
                : 'Guest checkout supported — no account required.'}
            </p>
          </div>
          {!isAuthenticated && (
            <Link to="/login" className="text-xs font-semibold text-forest-800 hover:underline">
              Sign in for saved orders →
            </Link>
          )}
        </div>

        <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-forest-950">
                1. Customer & Delivery Information
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="input-field"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="input-field"
                  />
                  {errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    House Number *
                  </label>
                  <input
                    type="text"
                    value={form.houseNumber}
                    onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                    className="input-field"
                  />
                  {errors.houseNumber && (
                    <p className="mt-1 text-xs text-red-600">{errors.houseNumber}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Street *
                  </label>
                  <input
                    type="text"
                    value={form.street}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    className="input-field"
                  />
                  {errors.street && <p className="mt-1 text-xs text-red-600">{errors.street}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Village / Town *
                  </label>
                  <input
                    type="text"
                    value={form.villageTown}
                    onChange={(e) => setForm({ ...form, villageTown: e.target.value })}
                    className="input-field"
                  />
                  {errors.villageTown && (
                    <p className="mt-1 text-xs text-red-600">{errors.villageTown}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    District *
                  </label>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    className="input-field"
                  />
                  {errors.district && <p className="mt-1 text-xs text-red-600">{errors.district}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    State *
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="input-field"
                  />
                  {errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-forest-900">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    className="input-field"
                  />
                  {errors.pincode && <p className="mt-1 text-xs text-red-600">{errors.pincode}</p>}
                </div>
              </div>
            </div>

            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-forest-950">
                2. Payment Options
              </h2>
              <div className="mt-4 space-y-3">
                {[
                  { id: 'Cash on Delivery', label: 'Cash on Delivery', icon: Banknote },
                  { id: 'UPI', label: 'UPI (Test Mode Gateway)', icon: Smartphone },
                  {
                    id: 'Online Payment',
                    label: 'Online Payment Gateway (Test Mode)',
                    icon: CreditCard,
                  },
                ].map(({ id, label, icon: Icon }) => (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${
                      form.paymentMethod === id
                        ? 'border-forest-800 bg-forest-50/60 ring-2 ring-forest-800/15'
                        : 'border-wood-200 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={id}
                      checked={form.paymentMethod === id}
                      onChange={() => setForm({ ...form, paymentMethod: id })}
                      className="accent-forest-800"
                    />
                    <Icon className="h-5 w-5 text-forest-800" />
                    <span className="text-sm font-bold text-forest-950">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card-surface sticky top-24 p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-forest-950">Order Information</h2>
              <div className="max-h-72 space-y-3 overflow-y-auto">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex items-center gap-3 rounded-xl bg-cream-50 p-3"
                  >
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-950">{item.name}</p>
                      <p className="text-xs text-wood-600">
                        Qty: {item.quantity} {item.size ? `• ${item.size}` : ''}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-forest-950">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-wood-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charges</span>
                  <span>{deliveryCharge === 0 ? 'Free' : formatCurrency(deliveryCharge)}</span>
                </div>
                <div className="flex justify-between border-t border-wood-200 pt-3 text-lg font-bold text-forest-950">
                  <span>Grand Total</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-4">
                <Lock className="h-4 w-4" />
                {submitting ? 'Processing...' : 'Place Order'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Test Mode Payment Gateway Verification Modal */}
      {gatewayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-elevated space-y-5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-forest-800" />
              <h2 className="font-display text-xl font-bold text-forest-950">
                Payment Gateway (Test Mode)
              </h2>
            </div>
            <div className="rounded-2xl bg-cream-50 p-4 text-sm space-y-1">
              <p>
                <strong>Order ID:</strong> {gatewayModal.order.orderId}
              </p>
              <p>
                <strong>Gateway Order:</strong> {gatewayModal.paymentOrder.gatewayOrderId}
              </p>
              <p>
                <strong>Amount:</strong> {formatCurrency(gatewayModal.order.totalAmount)}
              </p>
            </div>
            <p className="text-xs text-wood-600">
              In Test Mode, clicking Authorize executes server-side HMAC signature verification via{' '}
              <code>/api/payments/verify</code> before marking payment as Paid.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleAuthorizeTestPayment}
                disabled={verifyingPayment}
                className="btn-primary flex-1 py-3 text-xs"
              >
                {verifyingPayment ? 'Verifying...' : 'Authorize & Verify Payment'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setGatewayModal(null);
                  navigate(`/order-confirmation/${gatewayModal.order.orderId}`, {
                    state: { order: gatewayModal.order },
                  });
                }}
                className="btn-outline py-3 text-xs"
              >
                Pay Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
