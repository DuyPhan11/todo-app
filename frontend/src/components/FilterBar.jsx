import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { PRIORITY_OPTIONS } from '../utils/taskUtils';

const FILTER_TABS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'incomplete', label: 'Chưa hoàn thành' },
  { value: 'completed', label: 'Đã hoàn thành' },
  { value: 'high', label: 'Ưu tiên cao' },
  { value: 'overdue', label: 'Quá hạn' },
];

export default function FilterBar({
  filter,
  onFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  viewMode,
  onViewModeChange,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition-colors sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
      {/* Left: View Switcher + Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {/* View toggle (Board vs List) */}
        <div
          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800/80"
          role="group"
          aria-label="Chế độ hiển thị"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('board')}
            title="Chế độ bảng (Kanban)"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              viewMode === 'board'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Bảng</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            title="Chế độ danh sách"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Danh sách</span>
          </button>
        </div>

        <div className="hidden h-5 w-px bg-slate-200 sm:block dark:bg-slate-700" />

        {/* Filter tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onFilterChange(tab.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition cursor-pointer sm:text-sm ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs dark:bg-blue-600 dark:text-white'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Priority dropdown */}
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <SlidersHorizontal className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <select
          value={priorityFilter}
          onChange={(e) => onPriorityFilterChange(e.target.value)}
          aria-label="Lọc theo mức độ ưu tiên"
          className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <option value="">Tất cả mức ưu tiên</option>
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              Ưu tiên: {p}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
