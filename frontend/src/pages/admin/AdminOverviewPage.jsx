import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  Clock,
  CheckCircle2,
  Users,
  IndianRupee,
  Boxes,
  AlertTriangle,
} from 'lucide-react';
import api, { formatCurrency } from '../../services/api';
import { PageLoader } from '../../components/SkeletonLoader';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => {
        setStats(res.data.stats);
        setRecentOrders(res.data.recentOrders || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const kpis = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: Package, tone: 'bg-forest-50 text-forest-800' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: ShoppingCart, tone: 'bg-wood-50 text-wood-700' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0, icon: Clock, tone: 'bg-gold-50 text-gold-600' },
    { label: 'Completed Orders', value: stats?.completedOrders ?? 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Customers', value: stats?.totalCustomers ?? 0, icon: Users, tone: 'bg-forest-50 text-forest-800' },
    { label: 'Total Revenue', value: formatCurrency(stats?.totalRevenue ?? 0), icon: IndianRupee, tone: 'bg-gold-100 text-forest-950' },
    { label: 'Wholesale Enquiries', value: stats?.wholesaleEnquiries ?? 0, icon: Boxes, tone: 'bg-wood-50 text-wood-700' },
    { label: 'Low Stock Products', value: stats?.lowStockProducts ?? 0, icon: AlertTriangle, tone: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-wood-600">
          Monitor your four core products, retail & wholesale orders, and customer metrics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="card-surface flex items-center justify-between p-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-wood-500">
                {label}
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-forest-950">{value}</p>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-wood-100 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-forest-950">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-forest-800 hover:underline">
            View All →
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="p-6 text-sm text-wood-600">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-50 text-xs uppercase text-wood-600">
                <tr>
                  <th className="px-6 py-3">Order ID</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wood-100">
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-6 py-3 font-semibold text-forest-950">{o.orderId}</td>
                    <td className="px-6 py-3 text-wood-700">{o.customerDetails.fullName}</td>
                    <td className="px-6 py-3 text-xs text-wood-600">
                      {o.paymentMethod} ({o.paymentStatus})
                    </td>
                    <td className="px-6 py-3 font-bold">{formatCurrency(o.totalAmount)}</td>
                    <td className="px-6 py-3">
                      <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold text-forest-950">
                        {o.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
