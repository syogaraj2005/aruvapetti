import { useState, useEffect, useCallback } from 'react';
import { Search, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalData, setModalData] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/customers', {
        params: debouncedSearch ? { search: debouncedSearch } : {},
      });
      setCustomers(data.customers || []);
    } catch {
      toast.error('Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const viewHistory = async (id) => {
    try {
      const { data } = await api.get(`/admin/customers/${id}/orders`);
      setModalData(data);
    } catch {
      toast.error('Failed to fetch customer orders.');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-forest-950">Customer Management</h1>
      <div className="card-surface p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wood-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="input-field pl-10 py-2.5"
          />
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-wood-600">Loading customers...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-50 text-xs uppercase text-wood-600">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Orders</th>
                  <th className="px-5 py-3.5">Total Spent</th>
                  <th className="px-5 py-3.5 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wood-100">
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td className="px-5 py-3.5 font-bold text-forest-950">{c.name}</td>
                    <td className="px-5 py-3.5 text-xs text-wood-600">
                      {c.email} • {c.mobile || '-'}
                    </td>
                    <td className="px-5 py-3.5">{c.orderCount}</td>
                    <td className="px-5 py-3.5 font-bold">{formatCurrency(c.totalSpent)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => viewHistory(c._id)}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Orders
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="font-display text-lg font-bold">{modalData.customer.name} — Orders</h2>
              <button type="button" onClick={() => setModalData(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {modalData.orders.length === 0 ? (
              <p className="text-sm text-wood-600">No orders yet.</p>
            ) : (
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {modalData.orders.map((o) => (
                  <div key={o._id} className="flex justify-between rounded-xl bg-cream-50 p-3 text-sm">
                    <span>
                      <strong>{o.orderId}</strong> ({o.orderStatus})
                    </span>
                    <span className="font-bold">{formatCurrency(o.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
