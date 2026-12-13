import { useEffect, useState } from 'react';
import { Printer, Banknote, CreditCard, Landmark, Wallet } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../constants/stages';

export default function ReportsPage() {
  const [date, setDate] = useState(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async (targetDate = date) => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports/daily', { params: { date: targetDate } });
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport(date);
  }, [date]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gün Sonu Kasa Raporu</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Seçilen tarihe ait ödeme yöntemi kırılımları ve günlük siparişler ({date})
          </p>
        </div>

        <div className="no-print flex items-center gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium"
          />
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold shadow-sm transition"
          >
            <Printer className="w-4 h-4" />
            Yazdır
          </button>
        </div>
      </div>

      {/* Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Toplam Günlük Ciro</span>
            <Wallet className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            {formatCurrency(report?.total_revenue)}
          </div>
        </div>

        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-emerald-700 text-xs font-semibold uppercase">
            <span>Nakit</span>
            <Banknote className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-800 mt-2">
            {formatCurrency(report?.nakit)}
          </div>
        </div>

        <div className="bg-indigo-50 rounded-2xl border border-indigo-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-indigo-700 text-xs font-semibold uppercase">
            <span>Kredi Kartı</span>
            <CreditCard className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-indigo-800 mt-2">
            {formatCurrency(report?.kredi_karti)}
          </div>
        </div>

        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-amber-700 text-xs font-semibold uppercase">
            <span>Havale / EFT</span>
            <Landmark className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-800 mt-2">
            {formatCurrency(report?.havale)}
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="font-bold text-slate-800 mb-3">
          Günün Tahsilatları ({report?.payments?.length || 0})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-3 px-4">Saat</th>
                <th className="py-3 px-4">Sipariş No</th>
                <th className="py-3 px-4">Müşteri</th>
                <th className="py-3 px-4">Yöntem</th>
                <th className="py-3 px-4 text-right">Tutar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(report?.payments || []).map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 text-slate-500">{formatDate(p.paid_at, true)}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{p.order_no}</td>
                  <td className="py-3 px-4 text-slate-700">{p.customer_name}</td>
                  <td className="py-3 px-4 font-medium">{p.method}</td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-700">
                    {formatCurrency(p.amount)}
                  </td>
                </tr>
              ))}
              {!loading && (!report?.payments || report.payments.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Bu tarihte tahsilat kaydı bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="font-bold text-slate-800 mb-3">
          Günün Siparişleri ({report?.orders?.length || 0})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-3 px-4">Sipariş No</th>
                <th className="py-3 px-4">Müşteri</th>
                <th className="py-3 px-4">Durum</th>
                <th className="py-3 px-4 text-right">Toplam Tutar</th>
                <th className="py-3 px-4 text-right">Ödenen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(report?.orders || []).map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{o.order_no}</td>
                  <td className="py-3 px-4 text-slate-700">{o.customer?.full_name || '-'}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">
                    {formatCurrency(o.total_amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-700">
                    {formatCurrency(o.paid_amount)}
                  </td>
                </tr>
              ))}
              {!loading && (!report?.orders || report.orders.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Bu tarihte oluşturulmuş sipariş bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
