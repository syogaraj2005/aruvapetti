import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { KeyRound, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function ForgotPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentInfo, setSentInfo] = useState(null);

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Enter your registered email.');
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setSentInfo(data);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Password must be at least 6 characters.');
    setSubmitting(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success('Password updated! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset link invalid or expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-100 py-16">
      <div className="container-brand max-w-md">
        <div className="card-surface p-7 sm:p-9 space-y-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-800">
            <KeyRound className="h-6 w-6" />
          </div>

          {token ? (
            <>
              <h1 className="font-display text-2xl font-bold text-forest-950">Reset Password</h1>
              <form onSubmit={handleReset} className="space-y-4">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New Password (min. 6 chars)"
                  className="input-field"
                />
                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  {submitting ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </>
          ) : sentInfo ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-forest-800">
                <CheckCircle2 className="h-5 w-5" />
                <h1 className="font-display text-xl font-bold">Reset Link Sent</h1>
              </div>
              <p className="text-sm text-wood-700">{sentInfo.message}</p>
              {sentInfo.devResetToken && (
                <Link
                  to={`/reset-password/${sentInfo.devResetToken}`}
                  className="inline-block text-xs font-bold text-forest-800 underline"
                >
                  Open Dev Reset Link
                </Link>
              )}
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-forest-950">Forgot Password</h1>
              <form onSubmit={handleRequest} className="space-y-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Registered Email Address"
                  className="input-field"
                />
                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  {submitting ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
