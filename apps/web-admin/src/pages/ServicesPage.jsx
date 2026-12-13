import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import api from '../api/client';
import { CATEGORY_LABELS, formatCurrency } from '../constants/stages';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [editingPrices, setEditingPrices] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [newSvc, setNewSvc] = useState({
    name: '',
    category: 'yikama',
    unit: 'adet',
    price: '',
  });
  const [feedback, setFeedback] = useState('');

  const loadServices = async () => {
    const { data } = await api.get('/services');
    setServices(data);
    const priceMap = {};
    data.forEach((s) => {
      priceMap[s.id] = String(s.price);
    });
    setEditingPrices(priceMap);
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handlePriceSave = async (service) => {
    const newPrice = Number(editingPrices[service.id]);
    if (Number.isNaN(newPrice) || newPrice < 0) return;
    await api.put(`/services/${service.id}`, { price: newPrice });
    setFeedback(`"${service.name}" fiyatı güncellendi.`);
    loadServices();
  };

  const handleToggleActive = async (service) => {
    await api.put(`/services/${service.id}`, { is_active: !service.is_active });
    setFeedback(
      `"${service.name}" ${!service.is_active ? 'aktif edildi' : 'pasife alındı (Soft-Delete)'}.`
    );
    loadServices();
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/services', {
      ...newSvc,
      price: Number(newSvc.price),
      is_active: true,
    });
    setShowAdd(false);
    setNewSvc({ name: '', category: 'yikama', unit: 'adet', price: '' });
    loadServices();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hizmetler ve Fiyat Tarifesi</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Fiyatları güncelleyin veya hizmetleri aktif/pasif durumuna alın
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Yeni Hizmet
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {feedback}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
              <th className="py-3.5 px-4">Hizmet Adı</th>
              <th className="py-3.5 px-4">Kategori</th>
              <th className="py-3.5 px-4">Birim</th>
              <th className="py-3.5 px-4">Fiyat (₺)</th>
              <th className="py-3.5 px-4">Durum (Aktif / Pasif)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {services.map((s) => (
              <tr key={s.id} className={!s.is_active ? 'bg-slate-50/80 opacity-65' : ''}>
                <td className="py-3.5 px-4 font-bold text-slate-900">{s.name}</td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                    {CATEGORY_LABELS[s.category] || s.category}
                  </span>
                </td>
                <td className="py-3.5 px-4 uppercase text-xs font-semibold text-slate-500">
                  {s.unit}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={editingPrices[s.id] ?? ''}
                      onChange={(e) =>
                        setEditingPrices({ ...editingPrices, [s.id]: e.target.value })
                      }
                      className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold"
                    />
                    <button
                      onClick={() => handlePriceSave(s)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Güncelle
                    </button>
                    <span className="text-xs text-slate-400">({formatCurrency(s.price)})</span>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <button
                    onClick={() => handleToggleActive(s)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      s.is_active ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        s.is_active ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="ml-2.5 text-xs font-semibold text-slate-600">
                    {s.is_active ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Yeni Hizmet Ekle</h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Hizmet Adı"
                value={newSvc.name}
                onChange={(e) => setNewSvc({ ...newSvc, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newSvc.category}
                  onChange={(e) => setNewSvc({ ...newSvc, category: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="yikama">Yıkama</option>
                  <option value="kuru_temizleme">Kuru Temizleme</option>
                  <option value="utu">Ütü</option>
                </select>
                <select
                  value={newSvc.unit}
                  onChange={(e) => setNewSvc({ ...newSvc, unit: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="adet">Adet</option>
                  <option value="kg">Kg</option>
                </select>
              </div>
              <input
                type="number"
                required
                min="0"
                step="0.5"
                placeholder="Fiyat (₺)"
                value={newSvc.price}
                onChange={(e) => setNewSvc({ ...newSvc, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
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
    </div>
  );
}
