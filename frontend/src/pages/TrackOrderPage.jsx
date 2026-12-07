import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Clock, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency } from '../services/api';

const TRACKING_STEPS = [
  { key: 'Pending', label: 'Order Placed' },
  { key: 'Confirmed', label: 'Order Confirmed' },
  { key: 'Processing', label: 'Processing' },
  { key: 'Shipped', label: 'Shipped' },
  { key: 'Out for Delivery', label: 'Out for Delivery' },
  { key: 'Delivered', label: 'Delivered' },
];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [mobile, setMobile] = useState(searchParams.get('mobile') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e, autoId, autoMobile) => {
    if (e) e.preventDefault();
    const idVal = (autoId ?? orderId).trim();
    const mobVal = (autoMobile ?? mobile).trim();
    if (!idVal || !mobVal) {
      toast.error('Please enter both Order ID and Registered Mobile Number.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get(`/orders/track/${encodeURIComponent(idVal)}`, {
        params: { mobile: mobVal },
      });
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      toast.error(err.response?.data?.message || 'Unable to locate order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qId = searchParams.get('orderId');
    const qMob = searchParams.get('mobile');
    if (qId && qMob) {
      handleTrack(null, qId, qMob);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentIdx = order ? TRACKING_STEPS.findIndex((s) => s.key === order.orderStatus) : -1;

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand max-w-4xl">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Order Tracking
          </h1>
          <p className="mt-2 text-sm text-wood-700">
            Enter your Order ID and Registered Mobile Number to check real-time order progress.
          </p>
        </div>

        <form onSubmit={handleTrack} className="card-surface mt-8 grid gap-3 p-5 sm:grid-cols-12">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Order ID (ARV-...)"
            className="input-field sm:col-span-5"
          />
          <input
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Registered Mobile Number"
            className="input-field sm:col-span-5"
          />
          <button type="submit" disabled={loading} className="btn-primary sm:col-span-2">
            <Search className="h-4 w-4" />
            Track
          </button>
        </form>

        {order && (
          <div className="card-surface mt-8 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-wood-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-wood-500">Order ID</p>
                <h2 className="font-display text-2xl font-bold text-forest-950">
                  {order.orderId}
                </h2>
              </div>
              <span className="rounded-full bg-gold-100 px-4 py-1.5 text-xs font-bold text-forest-950">
                {order.orderStatus}
              </span>
            </div>

            {order.orderStatus !== 'Cancelled' && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {TRACKING_STEPS.map((step, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div key={step.key} className="text-center">
                      <div
                        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full ${
                          done ? 'bg-forest-800 text-gold-300' : 'bg-cream-200 text-wood-500'
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                      </div>
                      <p className="mt-1.5 text-[11px] font-semibold text-forest-950">
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid gap-4 border-t border-wood-100 pt-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase text-wood-500">Delivery Information</p>
                <p className="mt-1 font-semibold text-forest-950">
                  {order.customerDetails.fullName} ({order.customerDetails.mobile})
                </p>
                <p className="text-xs text-wood-700">
                  {order.customerDetails.houseNumber}, {order.customerDetails.street},{' '}
                  {order.customerDetails.villageTown}, {order.customerDetails.district},{' '}
                  {order.customerDetails.state} - {order.customerDetails.pincode}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-wood-500">Payment Status</p>
                <p className="mt-1 font-semibold text-forest-950">
                  {order.paymentMethod} — {order.paymentStatus}
                </p>
                <p className="text-xs text-wood-700">
                  Grand Total: {formatCurrency(order.totalAmount)}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-wood-100 pt-4">
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-xl bg-cream-50 px-4 py-2.5 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-forest-800" />
                    <span>
                      {item.name} {item.size ? `(${item.size})` : ''} × {item.quantity}
                    </span>
                  </div>
                  <span className="font-bold">{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
