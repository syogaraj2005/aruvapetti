import { useState, useEffect } from 'react';
import { Check, X, Trash2, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reviews', {
        params: filter !== 'all' ? { status: filter } : {},
      });
      setReviews(data.reviews || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const updateStatus = async (id, status) => {
    await api.put(`/admin/reviews/${id}`, { status });
    toast.success(`Review ${status}`);
    loadReviews();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete review?')) return;
    await api.delete(`/admin/reviews/${id}`);
    toast.success('Review deleted.');
    loadReviews();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-forest-950">Review Management</h1>
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                filter === s ? 'bg-forest-800 text-cream-50' : 'border bg-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-wood-600">Loading reviews...</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div key={rev._id} className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-wood-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="rounded-full bg-cream-200 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                    {rev.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-wood-800">{rev.comment}</p>
                <p className="mt-1 text-xs text-wood-500">
                  {rev.customerName} ({rev.location})
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {rev.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(rev._id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {rev.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => updateStatus(rev._id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-xl border border-gold-400 px-3 py-2 text-xs font-semibold"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(rev._id)}
                  className="rounded-xl border border-red-200 p-2 text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
