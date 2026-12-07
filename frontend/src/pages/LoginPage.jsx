import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      toast.success(`Welcome back, ${res.user.name}!`);
      navigate(res.user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-100 py-14">
      <div className="container-brand max-w-md">
        <div className="card-surface p-7 sm:p-9">
          <h1 className="font-display text-2xl font-bold text-forest-950">Customer Login</h1>
          <p className="mt-1 text-xs text-wood-600">
            Access your ARUVAPETTI profile, saved addresses, and order history.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-forest-900">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between">
                <label className="text-xs font-semibold text-forest-900">Password *</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest-700 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-wood-100 pt-5 text-center text-xs">
            <p className="text-wood-600">
              New to ARUVAPETTI?{' '}
              <Link to="/register" className="font-bold text-forest-800 hover:underline">
                Create an Account
              </Link>
            </p>
            <Link
              to="/checkout"
              className="inline-flex items-center gap-1 font-semibold text-wood-700 hover:text-forest-950"
            >
              Or Checkout as Guest <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
