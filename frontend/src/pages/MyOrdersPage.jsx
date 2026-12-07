import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import api, { API_ORIGIN, formatCurrency } from '../services/api';
import { PageLoader } from '../components/SkeletonLoader';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.orders || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand max-w-4xl space-y-6">
        <h1 className="font-display text-3xl font-bold text-forest-950">My Orders</h1>

        {orders.length === 0 ? (
          <div className="card-surface p-10 text-center">
            <p className="text-sm text-wood-600">You have not placed any orders yet.</p>
            <Link to="/products" className="btn-primary mt-4">
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="card-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-wood-100 pb-4">
                  <div>
                    <p className="font-display text-lg font-bold text-forest-950">
                      {order.orderId}
                    </p>
                    <p className="text-xs text-wood-500">
                      {new Date(order.createdAt).toLocaleDateString()} • {order.paymentMethod} (
                      {order.paymentStatus})
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-forest-950">
                      {order.orderStatus}
                    </span>
                    <span className="text-base font-bold text-forest-950">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm text-wood-700">
                      <span>
                        {item.name} {item.size ? `(${item.size})` : ''} × {item.quantity}
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-4 border-t border-wood-100 pt-3">
                  <a
                    href={`${API_ORIGIN}/api/orders/${order.orderId}/invoice`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-wood-700 hover:text-forest-950"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Invoice
                  </a>
                  <Link
                    to={`/track-order?orderId=${order.orderId}&mobile=${encodeURIComponent(
                      order.customerDetails.mobile
                    )}`}
                    className="text-xs font-bold text-forest-800 hover:underline"
                  >
                    Track Progress →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
