import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, UserPlus, CheckCircle2 } from 'lucide-react';
import api from '../api/client';
import { formatCurrency } from '../constants/stages';
import { useAuth } from '../context/AuthContext';

export default function NewOrderPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [deliveryType, setDeliveryType] = useState('subeden');
  const [promisedDate, setPromisedDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState([]);

  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    full_name: '',
    phone: '',
    district: '',
    address: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/customers'), api.get('/services?active=1')])
      .then(([custRes, svcRes]) => {
        setCustomers(custRes.data);
        setServices(svcRes.data);
        if (custRes.data.length > 0) setCustomerId(custRes.data[0].id);
        if (svcRes.data.length > 0) setSelectedServiceId(svcRes.data[0].id);
      })
      .catch((err) => setError(err.message));
  }, []);

  const addToCart = () => {
    const svc = services.find((s) => s.id === selectedServiceId);
    if (!svc) return;
    const qty = Math.max(0.1, Number(quantity) || 1);
    setCart((prev) => [
      ...prev,
      {
        tempId: Date.now() + Math.random(),
        service_id: svc.id,
        item_name: svc.name,
        unit: svc.unit,
        unit_price: svc.price,
        quantity: qty,
        line_total: Number((svc.price * qty).toFixed(2)),
        notes: notes.trim(),
      },
    ]);
    setQuantity(1);
    setNotes('');
  };

  const removeFromCart = (tempId) => {
    setCart((prev) => prev.filter((item) => item.tempId !== tempId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.line_total, 0);

  const handleQuickCustomerSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/customers', newCustomer);
      setCustomers((prev) => [...prev, data]);
      setCustomerId(data.id);
      setShowQuickCustomer(false);
      setNewCustomer({ full_name: '', phone: '', district: '', address: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Müşteri eklenemedi.');
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (!customerId) {
      setError('Lütfen müşteri seçiniz.');
      return;
    }
    if (cart.length === 0) {
      setError('Lütfen sepete en az bir parça ekleyiniz.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        customer_id: customerId,
        delivery_type: deliveryType,
        promised_date: promisedDate,
        changed_by_name: user?.full_name || 'Yönetici',
        items: cart.map((c) => ({
          service_id: c.service_id,
          quantity: c.quantity,
          notes: c.notes,
        })),
      });
      navigate(`/orders/${data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Sipariş oluşturulamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Yeni Sipariş Oluştur</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Müşteri seçin, parçaları sepete ekleyin ve barkodlu siparişi kaydedin
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Customer & Delivery */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-800">1. Müşteri & Teslimat Bilgileri</h2>
              <button
                type="button"
                onClick={() => setShowQuickCustomer((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700"
              >
                <UserPlus className="w-4 h-4" />
                Hızlı Müşteri Ekle
              </button>
            </div>

            {showQuickCustomer && (
              <form
                onSubmit={handleQuickCustomerSave}
                className="p-4 rounded-xl bg-sky-50 border border-sky-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <input
                  type="text"
                  placeholder="Ad Soyad *"
                  required
                  value={newCustomer.full_name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, full_name: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                />
                <input
                  type="text"
                  placeholder="Telefon *"
                  required
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                />
                <input
                  type="text"
                  placeholder="İlçe"
                  value={newCustomer.district}
                  onChange={(e) => setNewCustomer({ ...newCustomer, district: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                />
                <input
                  type="text"
                  placeholder="Adres"
                  value={newCustomer.address}
                  onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
                />
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickCustomer(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-white"
                  >
                    İptal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                  >
                    Müşteriyi Kaydet
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Müşteri</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.phone})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Teslimat Tipi
                </label>
                <select
                  value={deliveryType}
                  onChange={(e) => setDeliveryType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="subeden">Şubeden Teslim</option>
                  <option value="kurye">Kurye Teslimat</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Termin Tarihi
                </label>
                <input
                  type="date"
                  value={promisedDate}
                  onChange={(e) => setPromisedDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>
            </div>
          </div>

          {/* Add Service Item */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800">2. Parça / Hizmet Ekle</h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Hizmet</label>
                <select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.price} ₺/{s.unit}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Miktar</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Leke / Not
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Örn: Yaka lekesi"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={addToCart}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" />
                  Ekle
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cart Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <h2 className="font-bold text-slate-800">Sipariş Sepeti ({cart.length})</h2>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.tempId}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-sm text-slate-800">{item.item_name}</div>
                    <div className="text-xs text-slate-500">
                      {item.quantity} {item.unit} × {formatCurrency(item.unit_price)}
                    </div>
                    {item.notes && (
                      <div className="text-xs text-amber-700 mt-0.5">Not: {item.notes}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      {formatCurrency(item.line_total)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.tempId)}
                      className="p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {cart.length === 0 && (
                <div className="py-10 text-center text-sm text-slate-400">
                  Sepete henüz hizmet eklenmedi.
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Genel Toplam</span>
              <span className="text-2xl font-extrabold text-sky-600">
                {formatCurrency(totalAmount)}
              </span>
            </div>
            <button
              type="button"
              disabled={submitting || cart.length === 0}
              onClick={handleSubmitOrder}
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20 transition"
            >
              <CheckCircle2 className="w-5 h-5" />
              {submitting ? 'Kaydediliyor...' : 'Siparişi Oluştur'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
