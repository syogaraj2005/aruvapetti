import { useState, useEffect } from 'react';
import { Phone, Mail, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { getWholesaleWhatsAppUrl } from '../../services/whatsapp';

const ENQUIRY_STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'];

export default function AdminWholesalePage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/wholesale');
      setEnquiries(data.enquiries || []);
    } catch {
      toast.error('Failed to load wholesale enquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const updateEnquiry = async (id, payload) => {
    try {
      await api.put(`/admin/wholesale/${id}`, payload);
      toast.success('Enquiry updated.');
      loadEnquiries();
    } catch {
      toast.error('Update failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-forest-950">Wholesale Enquiries</h1>
        <p className="mt-1 text-sm text-wood-600">
          Manage bulk enquiries for Aruvapetti, Palakathi, Aruval Kathi, and Belts.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-wood-600">Loading enquiries...</p>
      ) : enquiries.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-wood-600">
          No wholesale enquiries yet.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <div key={e._id} className="card-surface p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-bold text-forest-950">
                      {e.enquiryId}
                    </span>
                    <span className="rounded-full bg-forest-50 px-3 py-0.5 text-xs font-semibold text-forest-800">
                      {e.requiredProduct} × {e.requiredQuantity}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-forest-900">
                    {e.customerName} {e.businessName ? `(${e.businessName})` : ''} • {e.location}
                  </p>
                  {e.additionalMessage && (
                    <p className="mt-2 rounded-xl bg-cream-50 p-3 text-xs text-wood-700">
                      {e.additionalMessage}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={e.status}
                    onChange={(ev) => updateEnquiry(e._id, { status: ev.target.value })}
                    className="rounded-xl border border-wood-200 bg-white px-3 py-2 text-xs font-semibold"
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <a
                    href={`tel:${e.mobile}`}
                    className="rounded-xl border p-2 text-forest-800 hover:bg-forest-50"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                  <a
                    href={`mailto:${e.email}`}
                    className="rounded-xl border p-2 text-forest-800 hover:bg-forest-50"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                  <a
                    href={getWholesaleWhatsAppUrl(e)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
              <input
                type="text"
                defaultValue={e.adminNotes}
                placeholder="Wholesale quote notes (blur to save)..."
                onBlur={(ev) => {
                  if (ev.target.value !== e.adminNotes) {
                    updateEnquiry(e._id, { adminNotes: ev.target.value });
                  }
                }}
                className="input-field py-2 text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
