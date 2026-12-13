import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Eye, X, MapPin, Phone } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../constants/stages';

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({ full_name: '', phone: '', district: '', address: '' });

  const loadCustomers = async (qVal = query) => {
    setLoading(true);
    try {
      const { data } = await api.get('/customers', {
        params: qVal.trim() ? { q: qVal.trim() } : {},
      });
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const openCustomerDetail = async (id) => {
    try {
      const { data } = await api.get(`/customers/${id}`);
      setSelectedCustomer(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/customers', form);
      setShowAddModal(false);
      setForm({ full_name: '', phone: '', district: '', address: '' });
      loadCustomers();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Müşteriler</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Müşteri listesi, geçmiş siparişler ve toplam harcama özeti
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Yeni Müşteri
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadCustomers(query);
        }}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Müşteri adı, telefon veya ilçe ara..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
        >
          Ara
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
              <th className="py-3.5 px-4">Ad Soyad</th>
              <th className="py-3.5 px-4">Telefon</th>
              <th className="py-3.5 px-4">İlçe</th>
              <th className="py-3.5 px-4">Adres</th>
              <th className="py-3.5 px-4 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-4 font-bold text-slate-900">{c.full_name}</td>
                <td className="py-3.5 px-4 text-slate-700">{c.phone}</td>
                <td className="py-3.5 px-4 text-slate-600">{c.district || '-'}</td>
                <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">{c.address || '-'}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    onClick={() => openCustomerDetail(c.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Detay & Siparişler
                  </button>
                </td>
              </tr>
            ))}
            {!loading && customers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-400">
                  Müşteri bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900">Yeni Müşteri Ekle</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Ad Soyad"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Telefon (Örn: 0532 ...)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="text"
                placeholder="İlçe"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Adres"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-xl text-slate-900">{selectedCustomer.full_name}</h3>
                <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-1">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    {selectedCustomer.phone}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {selectedCustomer.district} — {selectedCustomer.address}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-emerald-800">Toplam Müşteri Harcaması</span>
              <span className="text-xl font-extrabold text-emerald-700">
                {formatCurrency(selectedCustomer.total_spent)}
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-sm text-slate-800">
                Geçmiş Siparişler ({selectedCustomer.orders?.length || 0})
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {(selectedCustomer.orders || []).map((o) => (
                  <div
                    key={o.id}
                    className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div>
                      <Link
                        to={`/orders/${o.id}`}
                        className="font-bold text-sky-700 hover:underline text-sm"
                      >
                        {o.order_no}
                      </Link>
                      <div className="text-xs text-slate-400">{formatDate(o.created_at, true)}</div>
                    </div>
                    <StatusBadge status={o.status} />
                    <div className="text-right text-sm font-bold text-slate-900">
                      {formatCurrency(o.total_amount)}
                    </div>
                  </div>
                ))}
                {(!selectedCustomer.orders || selectedCustomer.orders.length === 0) && (
                  <div className="p-6 text-center text-sm text-slate-400">
                    Müşteriye ait sipariş bulunmuyor.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
