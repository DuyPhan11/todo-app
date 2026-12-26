import { AlertTriangle, CheckCircle2, Clock3, Layers } from 'lucide-react';

const STAT_CARDS = [
  {
    key: 'total',
    filterValue: 'all',
    label: 'Tổng công việc',
    icon: Layers,
    iconBg: 'bg-blue-50 text-blue-600',
    ringActive: 'ring-blue-500/30 border-blue-300',
  },
  {
    key: 'completed',
    filterValue: 'completed',
    label: 'Đã hoàn thành',
    icon: CheckCircle2,
    iconBg: 'bg-emerald-50 text-emerald-600',
    ringActive: 'ring-emerald-500/30 border-emerald-300',
  },
  {
    key: 'incomplete',
    filterValue: 'incomplete',
    label: 'Chưa hoàn thành',
    icon: Clock3,
    iconBg: 'bg-slate-100 text-slate-700',
    ringActive: 'ring-slate-400/30 border-slate-300',
  },
  {
    key: 'overdue',
    filterValue: 'overdue',
    label: 'Đã quá hạn',
    icon: AlertTriangle,
    iconBg: 'bg-rose-50 text-rose-600',
    ringActive: 'ring-rose-500/30 border-rose-300',
  },
];

export default function StatsSection({ stats, activeFilter, onSelectFilter }) {
  return (
    <section aria-label="Thống kê công việc" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {STAT_CARDS.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.filterValue;
        const count = stats?.[card.key] ?? 0;

        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter(card.filterValue)}
            className={`group flex items-center justify-between rounded-2xl border bg-white p-4 text-left shadow-xs transition hover:border-slate-300 hover:shadow-sm cursor-pointer ${
              isActive ? `ring-2 ${card.ringActive}` : 'border-slate-200/80'
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 sm:text-sm">{card.label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {count}
              </p>
            </div>
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition group-hover:scale-105 ${card.iconBg}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </button>
        );
      })}
    </section>
  );
}
