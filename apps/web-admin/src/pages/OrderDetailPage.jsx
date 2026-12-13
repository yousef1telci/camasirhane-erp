import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Barcode,
  Check,
  CreditCard,
  History,
  User,
} from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import {
  ORDER_STAGES,
  DELIVERY_LABELS,
  formatCurrency,
  formatDate,
} from '../constants/stages';
import { useAuth } from '../context/AuthContext';

export default function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('Nakit');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data);
      const rem = Math.max(0, Number(data.total_amount) - Number(data.paid_amount));
      setPayAmount(rem > 0 ? String(rem) : '');
    } catch (err) {
      setError(err.response?.data?.message || 'Sipariş yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  if (loading) {
    return <div className="py-12 text-center text-slate-400">Sipariş detayı yükleniyor...</div>;
  }

  if (!order) {
    return (
      <div className="py-12 text-center">
        <div className="text-rose-600 font-semibold">{error || 'Sipariş bulunamadı.'}</div>
        <Link to="/orders" className="text-sky-600 text-sm font-medium mt-2 inline-block">
          ← Siparişlere Dön
        </Link>
      </div>
    );
  }

  const currentStageIndex = ORDER_STAGES.findIndex((s) => s.key === order.status);
  const nextStage =
    currentStageIndex >= 0 && currentStageIndex < ORDER_STAGES.length - 1
      ? ORDER_STAGES[currentStageIndex + 1]
      : null;

  const remaining = Math.max(0, Number(order.total_amount) - Number(order.paid_amount));

  const handleAdvanceStatus = async (targetStatus) => {
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.put(`/orders/${order.id}/status`, {
        status: targetStatus,
        note: statusNote.trim(),
        changed_by_name: user?.full_name || 'Yönetici',
      });
      setOrder(data);
      setStatusNote('');
      setMessage('Sipariş durumu güncellendi.');
    } catch (err) {
      setError(err.response?.data?.message || 'Durum güncellenemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/payments', {
        order_id: order.id,
        amount: Number(payAmount),
        method: payMethod,
      });
      setOrder(data.order);
      const newRem = Math.max(
        0,
        Number(data.order.total_amount) - Number(data.order.paid_amount)
      );
      setPayAmount(newRem > 0 ? String(newRem) : '');
      setMessage('Ödeme başarıyla kaydedildi.');
    } catch (err) {
      setError(err.response?.data?.message || 'Ödeme kaydedilemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/orders"
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{order.order_no}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Oluşturma: {formatDate(order.created_at, true)} • Termin:{' '}
              {formatDate(order.promised_date)} •{' '}
              {DELIVERY_LABELS[order.delivery_type] || order.delivery_type}
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          {message}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Horizontal Stepper / Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-800">Üretim ve Teslimat Aşamaları</h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {ORDER_STAGES.map((stage, idx) => {
            const isCompleted = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex;
            return (
              <button
                key={stage.key}
                type="button"
                disabled={submitting || isCurrent}
                onClick={() => handleAdvanceStatus(stage.key)}
                className={`p-3.5 rounded-xl border text-left transition flex items-center gap-3 ${
                  isCurrent
                    ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-500/20'
                    : isCompleted
                    ? 'border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    isCurrent
                      ? 'bg-sky-600 text-white'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                </div>
                <div className="text-xs font-bold text-slate-800">{stage.label}</div>
              </button>
            );
          })}
        </div>

        {nextStage && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Aşama geçiş notu (opsiyonel)..."
              className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleAdvanceStatus(nextStage.key)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition"
            >
              Sonraki Aşamaya Geç: {nextStage.label}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Customer + Financial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-slate-800 font-bold">
            <User className="w-4 h-4 text-sky-600" />
            Müşteri Bilgileri
          </div>
          <div className="text-sm space-y-1.5">
            <div className="font-semibold text-slate-900 text-base">
              {order.customer?.full_name}
            </div>
            <div className="text-slate-600">Tel: {order.customer?.phone}</div>
            <div className="text-slate-600">İlçe: {order.customer?.district || '-'}</div>
            <div className="text-slate-500 text-xs">{order.customer?.address || '-'}</div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              Tahsilat & Ödeme Yönetimi
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Toplam Tutar</div>
              <div className="text-lg font-bold text-slate-900 mt-0.5">
                {formatCurrency(order.total_amount)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-700">Ödenen</div>
              <div className="text-lg font-bold text-emerald-700 mt-0.5">
                {formatCurrency(order.paid_amount)}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
              <div className="text-xs text-rose-700">Kalan Borç</div>
              <div className="text-lg font-bold text-rose-700 mt-0.5">
                {formatCurrency(remaining)}
              </div>
            </div>
          </div>

          {remaining > 0 && (
            <form onSubmit={handlePayment} className="flex flex-wrap gap-2.5 pt-2">
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={remaining}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
                placeholder="Tutar (TL)"
                className="w-36 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Nakit">Nakit</option>
                <option value="Kredi Kartı">Kredi Kartı</option>
                <option value="Havale">Havale</option>
              </select>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
              >
                Ödeme Ekle
              </button>
            </form>
          )}

          {order.payments?.length > 0 && (
            <div className="border-t border-slate-100 pt-3 space-y-1.5">
              <div className="text-xs font-semibold text-slate-400 uppercase">
                Tahsilat Geçmişi
              </div>
              {order.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs py-1.5 px-3 rounded-lg bg-slate-50"
                >
                  <span className="font-semibold text-slate-700">{p.method}</span>
                  <span className="text-slate-400">{formatDate(p.paid_at, true)}</span>
                  <span className="font-bold text-emerald-700">{formatCurrency(p.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-slate-800 mb-4">
          <Barcode className="w-4 h-4 text-sky-600" />
          Sipariş Kalemleri ve Barkodlar
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-3 px-4">Barkod</th>
                <th className="py-3 px-4">Hizmet / Parça</th>
                <th className="py-3 px-4 text-right">Miktar</th>
                <th className="py-3 px-4 text-right">Birim Fiyat</th>
                <th className="py-3 px-4 text-right">Toplam</th>
                <th className="py-3 px-4">Leke / Not</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(order.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-white font-mono text-xs">
                      <Barcode className="w-3.5 h-3.5 text-sky-400" />
                      {item.barcode}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{item.item_name}</td>
                  <td className="py-3 px-4 text-right">{item.quantity}</td>
                  <td className="py-3 px-4 text-right">{formatCurrency(item.unit_price)}</td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900">
                    {formatCurrency(item.line_total)}
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-xs">{item.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 font-bold text-slate-800 mb-4">
          <History className="w-4 h-4 text-indigo-600" />
          Durum Geçmişi (Denetim Kaydı)
        </div>
        <div className="space-y-2.5">
          {(order.histories || []).map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm"
            >
              <div className="flex items-center gap-3">
                <StatusBadge status={h.status} />
                <span className="font-medium text-slate-800">{h.note || '-'}</span>
              </div>
              <div className="text-xs text-slate-500">
                İşlemi Yapan: <strong className="text-slate-700">{h.changed_by_name}</strong> •{' '}
                {formatDate(h.changed_at, true)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
