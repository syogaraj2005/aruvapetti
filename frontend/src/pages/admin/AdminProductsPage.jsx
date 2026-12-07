import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { formatCurrency, resolveImageUrl } from '../../services/api';

const emptyForm = {
  name: '',
  tamilName: '',
  category: '',
  price: 0,
  stock: 10,
  availability: 'In Stock',
  shortDescription: '',
  tamilShortDescription: '',
  description: '',
  tamilDescription: '',
  availableSizes: '',
  specificationsText: '',
  images: [],
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/admin/products'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data.products || []);
      setCategories(catRes.data.categories || []);
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      category: categories[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      tamilName: p.tamilName || '',
      category: p.category?._id || p.category,
      price: p.price,
      stock: p.stock,
      availability: p.availability,
      shortDescription: p.shortDescription,
      tamilShortDescription: p.tamilShortDescription || '',
      description: p.description,
      tamilDescription: p.tamilDescription || '',
      availableSizes: (p.availableSizes || []).join(', '),
      specificationsText: (p.specifications || [])
        .map((s) => `${s.label}: ${s.value}`)
        .join('\n'),
      images: p.images || [],
      isActive: p.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    setUploading(true);
    try {
      const { data } = await api.post('/products/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.urls || [])] }));
      toast.success('Images uploaded!');
    } catch {
      toast.error('Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category || !form.shortDescription.trim()) {
      return toast.error('Name, category, and short description are required.');
    }

    const specs = form.specificationsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => {
        const [label, ...rest] = l.split(':');
        return { label: label?.trim(), value: rest.join(':').trim() || '-' };
      });

    const sizes = form.availableSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      tamilName: form.tamilName.trim() || form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      availability: form.availability,
      shortDescription: form.shortDescription.trim(),
      tamilShortDescription: form.tamilShortDescription.trim(),
      description: form.description.trim() || form.shortDescription.trim(),
      tamilDescription: form.tamilDescription.trim(),
      availableSizes: sizes,
      specifications: specs,
      images: form.images,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/products', payload);
        toast.success('Product created!');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const toggleProductActive = async (p) => {
    try {
      await api.put(`/products/${p._id}`, { isActive: !p.isActive });
      toast.success(`${p.name} ${!p.isActive ? 'enabled' : 'disabled'}.`);
      loadData();
    } catch {
      toast.error('Failed to toggle product status.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Deleted.');
      loadData();
    } catch {
      toast.error('Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-950">
            Product Management (4 Core Categories)
          </h1>
          <p className="mt-1 text-sm text-wood-600">
            Update prices, upload real photos, edit descriptions & specifications, manage stock, or
            enable/disable products.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-wood-600">Loading products...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream-50 text-xs uppercase text-wood-600">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price (₹)</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Enabled</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wood-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-cream-50/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(p.images?.[0])}
                          alt={p.name}
                          className="h-12 w-12 rounded-xl object-cover bg-cream-100"
                        />
                        <div>
                          <p className="font-bold text-forest-950">{p.name}</p>
                          <p className="text-xs text-wood-600">{p.tamilName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-wood-700">{p.category?.name}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-forest-950">{formatCurrency(p.price)}</span>
                      {p.isDemoPrice && (
                        <span className="ml-2 rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-bold text-wood-800">
                          Demo
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">{p.stock}</td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleProductActive(p)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                          p.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        <Power className="h-3 w-3" />
                        {p.isActive ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-wood-200 p-2 text-forest-800 hover:bg-forest-50"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id, p.name)}
                          className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-forest-950/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-elevated">
            <div className="flex items-center justify-between border-b border-wood-100 pb-4">
              <h2 className="font-display text-xl font-bold text-forest-950">
                {editingId ? 'Edit Product' : 'Add Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-wood-500" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">English Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Tamil Name *</label>
                  <input
                    type="text"
                    value={form.tamilName}
                    onChange={(e) => setForm({ ...form, tamilName: e.target.value })}
                    className="input-field py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Official Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field py-2.5"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.tamilName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Price (₹ INR) *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="input-field py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Availability</label>
                  <select
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    className="input-field py-2.5"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Made to Order">Made to Order</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Short Description (EN) *</label>
                  <input
                    type="text"
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    className="input-field py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Short Description (TA)</label>
                  <input
                    type="text"
                    value={form.tamilShortDescription}
                    onChange={(e) => setForm({ ...form, tamilShortDescription: e.target.value })}
                    className="input-field py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Full Description (EN) *</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Available Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.availableSizes}
                    onChange={(e) => setForm({ ...form, availableSizes: e.target.value })}
                    placeholder="e.g. Standard, Large"
                    className="input-field py-2.5"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Specifications (Label: Value per line)
                  </label>
                  <textarea
                    rows={2}
                    value={form.specificationsText}
                    onChange={(e) => setForm({ ...form, specificationsText: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">Product Photographs</label>
                <div className="flex flex-wrap items-center gap-3">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="relative h-16 w-16 overflow-hidden rounded-xl border">
                      <img src={resolveImageUrl(img)} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))
                        }
                        className="absolute right-0.5 top-0.5 rounded-full bg-forest-950/80 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <label className="flex h-16 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-forest-700/40 bg-forest-50 px-4 text-xs font-semibold text-forest-800">
                    <Upload className="h-4 w-4" />
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-wood-100 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-outline py-2 text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary py-2 text-xs">
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
