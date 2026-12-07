import { useState, useEffect, useCallback } from 'react';
import { Search, Eye, X, Ban, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { API_ORIGIN, formatCurrency } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';

const STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: {
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
          ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        },
      });
      setOrders(data.orders || []);
    } catch {
      toast.error('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (id, status) => {
    try {
      const { data } = await api.put(`/admin/orders/${id}/status`, { status });
      toast.success(`Order status updated to ${status}`);
      setOrders((prev) => prev.map((o) => (o._id === id ? data.order : o)));
      if (selectedOrder?._id === id) setSelectedOrder(data.order);
    } catch {
      toast.error('Failed to update status.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Order Management</h1>
        <p className="mt-1 text-sm text-wood-600">
          Update status, inspect customer details, download invoices, or cancel orders.
        </p>
      </div>

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-7">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wood-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Order ID, customer name, mobile..."
            className="input-field pl-10 py-2.5"
          />
        </div>
        <div className="sm:col-span-5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field py-2.5"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-wood-600">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="p-6 text-sm text-wood-600">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-50 text-xs uppercase text-wood-600">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wood-100">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-cream-50/50">
                    <td className="px-5 py-3.5 font-bold text-forest-950">{o.orderId}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{o.customerDetails.fullName}</p>
                      <p className="text-xs text-wood-600">{o.customerDetails.mobile}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-wood-600">
                      {o.paymentMethod} ({o.paymentStatus})
                    </td>
                    <td className="px-5 py-3.5 font-bold">{formatCurrency(o.totalAmount)}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleStatusChange(o._id, e.target.value)}
                        className="rounded-lg border border-wood-200 bg-white px-2.5 py-1 text-xs font-semibold"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="rounded-lg border border-wood-200 p-2 text-forest-800 hover:bg-forest-50"
                          title="Order Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <a
                          href={`${API_ORIGIN}/api/orders/${o.orderId}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-wood-200 p-2 text-forest-800 hover:bg-forest-50"
                          title="Download Invoice"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                        {o.orderStatus !== 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Cancel order ${o.orderId}?`)) {
                                handleStatusChange(o._id, 'Cancelled');
                              }
                            }}
                            className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                            title="Cancel Order"
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/50 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-elevated space-y-4">
            <div className="flex items-center justify-between border-b border-wood-100 pb-3">
              <h2 className="font-display text-xl font-bold text-forest-950">
                {selectedOrder.orderId}
              </h2>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5 text-wood-500" />
              </button>
            </div>
            <div className="rounded-2xl bg-cream-50 p-4 text-xs space-y-1">
              <p className="font-bold text-forest-950">{selectedOrder.customerDetails.fullName}</p>
              <p>
                {selectedOrder.customerDetails.mobile} • {selectedOrder.customerDetails.email}
              </p>
              <p>
                {selectedOrder.customerDetails.houseNumber}, {selectedOrder.customerDetails.street},{' '}
                {selectedOrder.customerDetails.villageTown},{' '}
                {selectedOrder.customerDetails.district}, {selectedOrder.customerDetails.state} -{' '}
                {selectedOrder.customerDetails.pincode}
              </p>
            </div>
            <div className="space-y-2">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between rounded-xl border p-3 text-sm">
                  <span>
                    {item.name} {item.size ? `(${item.size})` : ''} × {item.quantity}
                  </span>
                  <span className="font-bold">{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-base font-bold text-forest-950">
                <span>Grand Total</span>
                <span>{formatCurrency(selectedOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
