import { useState, useEffect } from 'react';
import { Save, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { resolveImageUrl } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';

export default function AdminSettingsPage() {
  const { settings, refreshSettings } = useSettings();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    try {
      const { data } = await api.post('/products/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, logoUrl: data.urls?.[0] || '' }));
      toast.success('Logo uploaded!');
    } catch {
      toast.error('Logo upload failed.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', {
        ...form,
        deliveryCharge: Number(form.deliveryCharge || 0),
        freeDeliveryThreshold: Number(form.freeDeliveryThreshold || 0),
      });
      await refreshSettings();
      toast.success('Website settings updated!');
    } catch {
      toast.error('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Website Settings</h1>
        <p className="mt-1 text-sm text-wood-600">
          Update business name, logo, phone, WhatsApp number, email, address, delivery rules, and
          social links.
        </p>
      </div>

      <form onSubmit={handleSave} className="card-surface max-w-3xl p-6 sm:p-8 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Name (English)</label>
            <input
              type="text"
              value={form.businessName || ''}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Business Name (Tamil)</label>
            <input
              type="text"
              value={form.tamilBusinessName || ''}
              onChange={(e) => setForm({ ...form, tamilBusinessName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Phone Number</label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsappNumber || ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Delivery Charge (₹)</label>
            <input
              type="number"
              value={form.deliveryCharge ?? 120}
              onChange={(e) => setForm({ ...form, deliveryCharge: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Free Delivery Above (₹)</label>
            <input
              type="number"
              value={form.freeDeliveryThreshold ?? 2500}
              onChange={(e) => setForm({ ...form, freeDeliveryThreshold: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Custom Logo</label>
            <div className="flex items-center gap-3">
              {form.logoUrl && (
                <img
                  src={resolveImageUrl(form.logoUrl)}
                  alt="Logo"
                  className="h-10 w-10 rounded-lg object-cover border"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed px-3 py-2 text-xs font-semibold text-forest-800">
                <Upload className="h-3.5 w-3.5" />
                Upload Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Address (English)</label>
          <textarea
            rows={2}
            value={form.address || ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Address (Tamil)</label>
          <textarea
            rows={2}
            value={form.tamilAddress || ''}
            onChange={(e) => setForm({ ...form, tamilAddress: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Facebook URL</label>
            <input
              type="text"
              value={form.socialLinks?.facebook || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, facebook: e.target.value },
                })
              }
              className="input-field py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Instagram URL</label>
            <input
              type="text"
              value={form.socialLinks?.instagram || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, instagram: e.target.value },
                })
              }
              className="input-field py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">YouTube URL</label>
            <input
              type="text"
              value={form.socialLinks?.youtube || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, youtube: e.target.value },
                })
              }
              className="input-field py-2"
            />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary px-8 py-3">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
