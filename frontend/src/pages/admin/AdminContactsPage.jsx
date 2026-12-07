import { useState, useEffect } from 'react';
import { Mail, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminContactsPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/contacts');
      setMessages(data.messages || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/admin/contacts/${id}`, { status });
    toast.success(`Marked ${status}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-forest-950">Contact Inbox</h1>
      {loading ? (
        <p className="text-sm text-wood-600">Loading messages...</p>
      ) : messages.length === 0 ? (
        <div className="card-surface p-8 text-center text-sm text-wood-600">No messages yet.</div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m._id} className="card-surface flex flex-wrap items-start justify-between gap-4 p-6">
              <div>
                <h3 className="font-display text-lg font-bold text-forest-950">{m.subject}</h3>
                <p className="text-xs text-wood-600">
                  {m.name} ({m.email} {m.mobile ? `• ${m.mobile}` : ''})
                </p>
                <p className="mt-2 text-sm text-forest-950">{m.message}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={m.status}
                  onChange={(e) => updateStatus(m._id, e.target.value)}
                  className="rounded-xl border px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="Unread">Unread</option>
                  <option value="Read">Read</option>
                  <option value="Replied">Replied</option>
                </select>
                <a href={`mailto:${m.email}`} className="rounded-xl border p-2 text-forest-800">
                  <Mail className="h-4 w-4" />
                </a>
                {m.mobile && (
                  <a href={`tel:${m.mobile}`} className="rounded-xl border p-2 text-forest-800">
                    <Phone className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
