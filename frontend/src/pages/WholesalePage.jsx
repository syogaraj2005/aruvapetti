import { useState } from 'react';
import { Boxes, CheckCircle2, MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { getWholesaleWhatsAppUrl } from '../services/whatsapp';

export default function WholesalePage() {
  const { settings } = useSettings();
  const [form, setForm] = useState({
    customerName: '',
    mobile: '',
    email: '',
    businessName: '',
    requiredProduct: 'Aruvapetti',
    requiredQuantity: 10,
    location: '',
    additionalMessage: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.mobile.trim() || !form.email.trim() || !form.location.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/wholesale', {
        ...form,
        requiredQuantity: Number(form.requiredQuantity),
      });
      setSubmittedEnquiry(data.enquiry);
      toast.success('Wholesale enquiry submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-cream-100 py-12">
      <div className="container-brand max-w-4xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-4 py-1.5 text-xs font-bold text-forest-800">
            <Boxes className="h-4 w-4" />
            Bulk & Wholesale Orders
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Wholesale Enquiry — Direct Manufacturer
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-wood-700">
            Submit bulk order enquiries for Aruvapetti, Palakathi, Aruval Kathi, and Belts for
            agricultural stores, estates, and wholesale traders.
          </p>
        </div>

        {submittedEnquiry ? (
          <div className="card-surface mt-10 p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-forest-800" />
            <h2 className="mt-3 font-display text-2xl font-bold text-forest-950">
              Enquiry Logged ({submittedEnquiry.enquiryId})
            </h2>
            <p className="mt-2 text-sm text-wood-700">
              Our manufacturing team has received your wholesale enquiry and will contact you shortly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={getWholesaleWhatsAppUrl(submittedEnquiry, settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Connect on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSubmittedEnquiry(null)}
                className="btn-outline"
              >
                New Enquiry
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card-surface mt-10 p-6 sm:p-10">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Business Name
                </label>
                <input
                  type="text"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="Farm / Store / Trading Co."
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Required Product *
                </label>
                <select
                  value={form.requiredProduct}
                  onChange={(e) => setForm({ ...form, requiredProduct: e.target.value })}
                  className="input-field"
                >
                  <option value="Aruvapetti">Aruvapetti (அருவாப்பெட்டி)</option>
                  <option value="Palakathi">Palakathi (பாளைக்கத்தி)</option>
                  <option value="Aruval Kathi">Aruval Kathi (அருவாள் கத்தி)</option>
                  <option value="Belts">Belts (பெல்ட்கள்)</option>
                  <option value="All Four Products Mixed Bundle">All Four Products (Mixed Bulk)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Required Quantity *
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.requiredQuantity}
                  onChange={(e) => setForm({ ...form, requiredQuantity: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Location *
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Town, District, State"
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-forest-950">
                  Additional Message
                </label>
                <textarea
                  rows={3}
                  value={form.additionalMessage}
                  onChange={(e) => setForm({ ...form, additionalMessage: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary mt-6 px-8 py-3.5">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Wholesale Enquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
