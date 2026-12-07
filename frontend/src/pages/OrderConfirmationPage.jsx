import { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Download, PackageCheck } from 'lucide-react';
import api, { API_ORIGIN, formatCurrency } from '../services/api';

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (!order && orderId) {
      api
        .get(`/orders/${orderId}`)
        .then((res) => setOrder(res.data.order))
        .catch(() => {});
    }
  }, [order, orderId]);

  return (
    <div className="bg-cream-100 py-16">
      <div className="container-brand max-w-2xl">
        <div className="card-surface p-8 text-center sm:p-10 space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest-50 text-forest-800">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-forest-950">
              Order Confirmation
            </h1>
            <p className="mt-2 text-sm text-wood-700">
              Thank you for shopping with ARUVAPETTI. Your order has been saved.
            </p>
          </div>

          <div className="rounded-2xl border border-forest-200 bg-forest-50/70 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-wood-600">
              Unique Order ID
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-forest-950">
              {order?.orderId || orderId}
            </p>
            {order && (
              <div className="mt-3 flex flex-wrap justify-center gap-3 text-xs text-forest-900">
                <span>Status: {order.orderStatus}</span>
                <span>•</span>
                <span>
                  Payment: {order.paymentMethod} ({order.paymentStatus})
                </span>
                <span>•</span>
                <span>Total: {formatCurrency(order.totalAmount)}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to={`/track-order?orderId=${order?.orderId || orderId}&mobile=${encodeURIComponent(
                order?.customerDetails?.mobile || ''
              )}`}
              className="btn-primary"
            >
              <PackageCheck className="h-4 w-4" />
              Track Order
            </Link>
            <a
              href={`${API_ORIGIN}/api/orders/${order?.orderId || orderId}/invoice`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              <Download className="h-4 w-4" />
              Download Invoice
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
