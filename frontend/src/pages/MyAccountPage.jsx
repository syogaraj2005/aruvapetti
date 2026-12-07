import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Save, LogOut, Trash2, Plus, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MyAccountPage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user?.name || '', mobile: user?.mobile || '' });
  const [addresses, setAddresses] = useState([]);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    mobile: user?.mobile || '',
    houseNumber: '',
    street: '',
    villageTown: '',
    district: '',
    state: 'Tamil Nadu',
    pincode: '',
  });
  const [saving, setSaving] = useState(false);

  const loadAccount = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      setAddresses(data.addresses || []);
    } catch {}
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profile);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addrForm);
      toast.success('Address saved!');
      setAddrForm((p) => ({ ...p, houseNumber: '', street: '', villageTown: '', district: '', pincode: '' }));
      loadAccount();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address.');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      toast.success('Address removed.');
      loadAccount();
    } catch {}
  };

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-wood-200 pb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-forest-950">My Account</h1>
            <p className="text-sm text-wood-600">{user?.email}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/my-orders" className="btn-outline py-2.5 text-xs">
              <Package className="h-4 w-4" />
              My Orders
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="btn-outline border-red-200 py-2.5 text-xs text-red-700 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handleSaveProfile} className="card-surface p-6 space-y-4 lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-forest-950">Profile Details</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Mobile Number</label>
              <input
                type="tel"
                value={profile.mobile}
                onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                className="input-field"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>

          <div className="card-surface p-6 space-y-5 lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-forest-950">Saved Addresses</h2>
            {addresses.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <div key={a._id} className="rounded-2xl border border-wood-200 bg-cream-50 p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-forest-950">{a.label}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(a._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 font-semibold">{a.fullName} ({a.mobile})</p>
                    <p className="text-wood-700">
                      {a.houseNumber}, {a.street}, {a.villageTown}, {a.district}, {a.state} - {a.pincode}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="border-t border-wood-100 pt-4 space-y-3">
              <p className="text-xs font-bold uppercase text-wood-600">Add New Address</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="House No *"
                  value={addrForm.houseNumber}
                  onChange={(e) => setAddrForm({ ...addrForm, houseNumber: e.target.value })}
                  className="input-field py-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Street *"
                  value={addrForm.street}
                  onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                  className="input-field py-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Village / Town *"
                  value={addrForm.villageTown}
                  onChange={(e) => setAddrForm({ ...addrForm, villageTown: e.target.value })}
                  className="input-field py-2"
                  required
                />
                <input
                  type="text"
                  placeholder="District *"
                  value={addrForm.district}
                  onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })}
                  className="input-field py-2"
                  required
                />
                <input
                  type="text"
                  placeholder="State *"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="input-field py-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Pincode *"
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  className="input-field py-2"
                  required
                />
              </div>
              <button type="submit" className="btn-outline py-2 text-xs">
                <Plus className="h-3.5 w-3.5" />
                Save Address
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
