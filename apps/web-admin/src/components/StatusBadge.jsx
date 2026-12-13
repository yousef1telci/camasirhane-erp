import { STAGE_MAP } from '../constants/stages';

export default function StatusBadge({ status }) {
  const info = STAGE_MAP[status] || {
    label: status,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${info.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${info.dotClass}`} />
      {info.label}
    </span>
  );
}
