import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
      toast.error('Please enter name, valid email, and password (6+ chars).');
      return;
    }
    setSubmitting(true);
    try {
      const res = await register({
        ...form,
        preferredLanguage: lang,
      });
      toast.success(`Welcome to ARUVAPETTI, ${res.user.name}!`);
      navigate('/account', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand max-w-md">
        <div className="card-surface p-7 sm:p-9">
          <h1 className="font-display text-2xl font-bold text-forest-950">Create Account</h1>
          <p className="mt-1 text-xs text-wood-600">
            Save your delivery addresses, cart items, and track all orders in one place.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-forest-900">
                Full Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-forest-900">
                Mobile Number
              </label>
              <input
                type="tel"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="input-field"
              />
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
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-forest-900">
                Password *
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 6 characters"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          <p className="mt-6 border-t border-wood-100 pt-5 text-center text-xs text-wood-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-forest-800 hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
