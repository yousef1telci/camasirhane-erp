import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  Clock,
  CheckCircle2,
  Wallet,
  TrendingUp,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import api from '../api/client';
import { ORDER_STAGES, formatCurrency } from '../constants/stages';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports/summary');
      setSummary(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const kpiCards = [
    {
      title: 'Bugünkü Ciro',
      value: formatCurrency(summary?.today_revenue),
      icon: Banknote,
      gradient: 'from-emerald-500 to-teal-600',
      sub: 'Bugün tahsil edilen ödemeler',
    },
    {
      title: 'Aktif Siparişler',
      value: summary?.active_orders ?? 0,
      icon: Clock,
      gradient: 'from-sky-500 to-blue-600',
      sub: 'İşlemdeki toplam sipariş',
    },
    {
      title: 'Teslime Hazır',
      value: summary?.ready_orders ?? 0,
      icon: CheckCircle2,
      gradient: 'from-violet-500 to-indigo-600',
      sub: 'Müşteri teslimi bekleyen',
    },
    {
      title: 'Toplam Alacak',
      value: formatCurrency(summary?.total_debt),
      icon: Wallet,
      gradient: 'from-amber-500 to-orange-600',
      sub: 'Açık sipariş bakiyeleri',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Yönetim Özeti</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Anlık işletme durumu, aşama dağılımları ve en çok tercih edilen hizmetler
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={loadSummary}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium shadow-sm transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
          <Link
            to="/orders/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4" />
            Yeni Sipariş
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className={`rounded-2xl p-5 text-white bg-gradient-to-br ${card.gradient} shadow-lg`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-medium text-white/85">{card.title}</div>
                  <div className="text-2xl font-bold mt-2">{card.value}</div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-xs text-white/80 mt-3">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Stage Counters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-800 mb-4">Sipariş Aşama Sayaçları</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {ORDER_STAGES.map((stage) => (
            <Link
              key={stage.key}
              to={`/orders?status=${stage.key}`}
              className={`p-4 rounded-xl border transition hover:shadow-md ${stage.cardClass}`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
                <span className={`w-2.5 h-2.5 rounded-full ${stage.dotClass}`} />
                {stage.label}
              </div>
              <div className="text-3xl font-extrabold mt-2">
                {summary?.stage_counts?.[stage.key] ?? 0}
              </div>
              <div className="text-xs opacity-75 mt-1">Siparişleri görüntüle →</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Top 5 Services */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-sky-600" />
          <h2 className="text-base font-bold text-slate-800">En Çok Tercih Edilen 5 Hizmet</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Hizmet Adı</th>
                <th className="py-3 px-4 text-right">Toplam Miktar</th>
                <th className="py-3 px-4 text-right">Toplam Gelir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(summary?.top_services || []).map((svc, idx) => (
                <tr key={svc.name} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 font-bold text-slate-400">{idx + 1}</td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{svc.name}</td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700">
                    {svc.total_quantity}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-600">
                    {formatCurrency(svc.total_revenue)}
                  </td>
                </tr>
              ))}
              {!loading && (!summary?.top_services || summary.top_services.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Henüz hizmet verisi bulunmuyor.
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
