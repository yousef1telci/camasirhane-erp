import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, PlusCircle, Eye } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import { ORDER_STAGES, DELIVERY_LABELS, formatCurrency, formatDate } from '../constants/stages';

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'all';

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async (statusVal = statusFilter, qVal = query) => {
    setLoading(true);
    try {
      const params = {};
      if (statusVal && statusVal !== 'all') params.status = statusVal;
      if (qVal.trim()) params.q = qVal.trim();
      const { data } = await api.get('/orders', { params });
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(statusFilter, query);
  }, [statusFilter]);

  const handleStatusClick = (key) => {
    setStatusFilter(key);
    if (key === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ status: key });
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOrders(statusFilter, query);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Siparişler</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tüm siparişleri durum bazlı filtreleyin, barkod veya müşteri ile arayın
          </p>
        </div>
        <Link
          to="/orders/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          Yeni Sipariş
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleStatusClick('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Tümü
          </button>
          {ORDER_STAGES.map((stage) => (
            <button
              key={stage.key}
              onClick={() => handleStatusClick(stage.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                statusFilter === stage.key
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sipariş no (SP-2026-...), müşteri adı, telefon veya barkod ara..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition"
          >
            Ara
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-3.5 px-4">Sipariş No</th>
                <th className="py-3.5 px-4">Müşteri</th>
                <th className="py-3.5 px-4">Parça</th>
                <th className="py-3.5 px-4">Durum</th>
                <th className="py-3.5 px-4">Teslimat</th>
                <th className="py-3.5 px-4">Termin</th>
                <th className="py-3.5 px-4 text-right">Toplam / Kalan</th>
                <th className="py-3.5 px-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const remaining = Math.max(0, order.total_amount - order.paid_amount);
                return (
                  <tr key={order.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{order.order_no}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {order.customer?.full_name || '-'}
                      </div>
                      <div className="text-xs text-slate-400">{order.customer?.phone || ''}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {order.items?.length || 0} kalem
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                      {DELIVERY_LABELS[order.delivery_type] || order.delivery_type}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {formatDate(order.promised_date)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="font-bold text-slate-900">
                        {formatCurrency(order.total_amount)}
                      </div>
                      <div
                        className={`text-xs font-semibold ${
                          remaining > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {remaining > 0 ? `Kalan: ${formatCurrency(remaining)}` : 'Ödendi'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-semibold text-xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Detay
                      </Link>
                    </td>
                  </tr>
                );
              })}

              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Kriterlere uygun sipariş bulunamadı.
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    Siparişler yükleniyor...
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
