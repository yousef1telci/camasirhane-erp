export const ORDER_STAGES = [
  {
    key: 'alindi',
    label: 'Teslim Alındı',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    dotClass: 'bg-sky-500',
    cardClass: 'border-sky-200 bg-sky-50/70 text-sky-900',
  },
  {
    key: 'yikamada',
    label: 'Yıkamada',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    dotClass: 'bg-indigo-500',
    cardClass: 'border-indigo-200 bg-indigo-50/70 text-indigo-900',
  },
  {
    key: 'utude',
    label: 'Ütüde',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    cardClass: 'border-amber-200 bg-amber-50/70 text-amber-900',
  },
  {
    key: 'hazir',
    label: 'Hazır',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
    cardClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
  },
  {
    key: 'teslim_edildi',
    label: 'Teslim Edildi',
    badgeClass: 'bg-slate-200 text-slate-800 border-slate-300',
    dotClass: 'bg-slate-500',
    cardClass: 'border-slate-200 bg-slate-100/80 text-slate-800',
  },
];

export const STAGE_MAP = Object.fromEntries(ORDER_STAGES.map((s) => [s.key, s]));

export const CATEGORY_LABELS = {
  yikama: 'Yıkama',
  kuru_temizleme: 'Kuru Temizleme',
  utu: 'Ütü',
};

export const DELIVERY_LABELS = {
  subeden: 'Şubeden Teslim',
  kurye: 'Kurye Teslimat',
};

export function formatCurrency(value) {
  const num = Number(value || 0);
  return `${num.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ₺`;
}

export function formatDate(value, withTime = false) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('tr-TR', withTime
    ? { dateStyle: 'short', timeStyle: 'short' }
    : { dateStyle: 'medium' });
}
