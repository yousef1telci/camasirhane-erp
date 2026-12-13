import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Shirt, Check, ShieldCheck, ArrowLeft } from 'lucide-react';
import api from '../api/client';
import { ORDER_STAGES, DELIVERY_LABELS, formatDate } from '../constants/stages';

export default function TrackPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const searchOrder = async (targetCode) => {
    const clean = (targetCode ?? code).trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(`/track/${encodeURIComponent(clean)}`);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Sipariş bulunamadı.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    searchOrder(code);
  };

  const currentIdx = result
    ? ORDER_STAGES.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-md">
              <Shirt className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Online Sipariş Takip</h1>
              <p className="text-xs text-slate-500">Çamaşırhane & Kuru Temizleme ERP</p>
            </div>
          </div>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-sky-600 px-3 py-2 rounded-xl bg-white border border-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Personel Girişi
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg space-y-4">
          <div>
            <h2 className="font-bold text-slate-800">Kıyafetiniz Hangi Aşamada?</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Fişinizdeki sipariş numarasını (SP-2026-...) veya parça barkodunu girin.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Örn: SP-2026-00002 veya SP-2026-00003-01"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-md transition"
            >
              {loading ? 'Sorgulanıyor...' : 'Sorgula'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Örnek kodlar:</span>
            {['SP-2026-00002', 'SP-2026-00003-01', 'SP-2026-00004'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setCode(sample);
                  searchOrder(sample);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 font-mono transition"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium text-center">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sipariş Numarası
                </div>
                <div className="text-2xl font-extrabold text-slate-900">{result.order_no}</div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Müşteri: {result.customer_name}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Termin: {formatDate(result.promised_date)} •{' '}
                  {DELIVERY_LABELS[result.delivery_type] || result.delivery_type}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-3">
              <div className="text-sm font-bold text-slate-800">İşlem Durumu</div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {ORDER_STAGES.map((stage, idx) => {
                  const done = idx <= currentIdx;
                  const active = idx === currentIdx;
                  return (
                    <div
                      key={stage.key}
                      className={`p-3 rounded-2xl border text-center transition ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600 shadow-md'
                          : done
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full mx-auto mb-1.5 flex items-center justify-center text-xs font-bold ${
                          active
                            ? 'bg-white text-sky-600'
                            : done
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div className="text-xs font-bold">{stage.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-slate-800">
                Parçalar ({result.items_count})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {result.items.map((it) => (
                  <div
                    key={it.barcode}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-800">
                      {it.item_name} ({it.quantity})
                    </span>
                    <span className="font-mono text-slate-500">{it.barcode}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-slate-800">İşlem Geçmişi</div>
              <div className="space-y-2">
                {result.histories.map((h, idx) => {
                  const stageInfo = ORDER_STAGES.find((s) => s.key === h.status);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-xl bg-slate-50 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800">
                          {stageInfo?.label || h.status}
                        </span>
                        {h.note && <span className="text-slate-500 ml-2">— {h.note}</span>}
                      </div>
                      <span className="text-slate-400">{formatDate(h.changed_at, true)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
