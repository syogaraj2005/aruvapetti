import { useState, useEffect } from 'react';
import { Star, Send, CheckCircle2, BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { fallbackProducts, fallbackReviews } from '../utils/fallbackCatalog';

export default function ReviewsPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ total: 0, averageRating: 0 });
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    customerName: '',
    location: '',
    product: '',
    rating: 5,
    title: '',
    comment: '',
  });

  useEffect(() => {
    if (user) {
      setForm((p) => ({ ...p, customerName: p.customerName || user.name || '' }));
    }
  }, [user]);

  useEffect(() => {
    Promise.all([api.get('/reviews'), api.get('/products?limit=10')])
      .then(([revRes, prodRes]) => {
        const revs = revRes.data?.reviews;
        const prods = prodRes.data?.products;
        if (!Array.isArray(revs) || !Array.isArray(prods)) throw new Error('Fallback');
        setReviews(revs);
        setStats(revRes.data.stats || { total: revs.length, averageRating: 4.8 });
        setProducts(prods);
      })
      .catch(() => {
        setReviews(fallbackReviews);
        setStats({ total: fallbackReviews.length, averageRating: 4.8 });
        setProducts(fallbackProducts);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.comment.trim()) {
      toast.error('Please enter your name and comment.');
      return;
    }
    try {
      await api.post('/reviews', { ...form, product: form.product || null });
      setSubmitted(true);
      setForm((p) => ({ ...p, title: '', comment: '', rating: 5 }));
      toast.success('Review submitted for admin moderation!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed.');
    }
  };

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand">
        <div className="flex flex-col justify-between gap-4 border-b border-wood-200 pb-8 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-wood-600">
              {t.sections.reviewsEyebrow}
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              {t.sections.reviewsTitle}
            </h1>
          </div>
          <div className="card-surface px-6 py-4 flex items-center gap-3">
            <span className="font-display text-3xl font-bold text-forest-950">
              {stats.averageRating || '5.0'}
            </span>
            <div>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
                ))}
              </div>
              <p className="text-xs text-wood-600">{stats.total} approved review(s)</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {loading ? (
              <p className="text-sm text-wood-600">Loading reviews...</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="card-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-wood-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {rev.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-bold text-forest-800">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified Purchase
                        </span>
                      )}
                      {rev.product?.name && (
                        <span className="rounded-full bg-cream-200 px-2.5 py-0.5 text-[11px] font-semibold text-forest-900">
                          {rev.product.name}
                        </span>
                      )}
                    </div>
                  </div>
                  {rev.title && (
                    <h3 className="mt-3 font-display text-lg font-bold text-forest-950">
                      {rev.title}
                    </h3>
                  )}
                  <p className="mt-2 text-sm text-wood-700">{rev.comment}</p>
                  <p className="mt-3 text-xs font-bold text-forest-950">
                    {rev.customerName} <span className="font-normal text-wood-500">• {rev.location}</span>
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="card-surface sticky top-24 p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold text-forest-950">Submit a Review</h2>
              {submitted ? (
                <div className="mt-5 rounded-2xl bg-forest-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-forest-700" />
                  <p className="mt-3 font-semibold text-forest-950">Review submitted!</p>
                  <p className="mt-1 text-xs text-wood-600">Pending admin approval.</p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-outline mt-4 py-2 text-xs"
                  >
                    Write Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <input
                    type="text"
                    placeholder="Your Name *"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="input-field py-2.5"
                  />
                  <input
                    type="text"
                    placeholder="Town / District"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="input-field py-2.5"
                  />
                  <select
                    value={form.product}
                    onChange={(e) => setForm({ ...form, product: e.target.value })}
                    className="input-field py-2.5"
                  >
                    <option value="">Select Product (Optional)</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.tamilName})
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} type="button" onClick={() => setForm({ ...form, rating: s })}>
                        <Star
                          className={`h-6 w-6 ${
                            s <= form.rating ? 'fill-gold-400 text-gold-400' : 'text-wood-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Review Headline"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input-field py-2.5"
                  />
                  <textarea
                    rows={3}
                    placeholder="Write your feedback *"
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    className="input-field"
                  />
                  <button type="submit" className="btn-primary w-full py-3">
                    <Send className="h-4 w-4" />
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
