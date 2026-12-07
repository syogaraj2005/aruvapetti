import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return toast.error('Enter admin email and password.');
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (res.user?.role !== 'admin') {
        logout();
        return toast.error('Administrator role required.');
      }
      toast.success('Signed in to ARUVAPETTI Admin');
      navigate('/admin', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-forest-950 px-4 py-12">
      <div className="mb-8">
        <BrandLogo light />
      </div>
      <div className="w-full max-w-md rounded-3xl border border-forest-800 bg-white p-8 shadow-elevated">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-gold-600" />
          <h1 className="font-display text-2xl font-bold text-forest-950">Admin Login</h1>
        </div>
        <p className="mt-1 text-xs text-wood-600">Protected via JWT & role-based authorization.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
          />
          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
            <Lock className="h-4 w-4" />
            {submitting ? 'Authenticating...' : 'Login to Dashboard'}
          </button>
        </form>
        <div className="mt-5 border-t border-wood-100 pt-4 text-center">
          <Link to="/" className="text-xs font-semibold text-wood-600 hover:text-forest-950">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
