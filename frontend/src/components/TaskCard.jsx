import { Calendar, Check, Clock, Pencil, Trash2 } from 'lucide-react';
import {
  formatDateTime,
  getTaskStatusMeta,
  isTaskOverdue,
  PRIORITY_STYLES,
} from '../utils/taskUtils';

export default function TaskCard({ task, onToggle, onEdit, onDelete, isBusy }) {
  const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
  const statusMeta = getTaskStatusMeta(task);
  const overdue = isTaskOverdue(task);

  return (
    <article className="group rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      {/* Top row: Completion toggle + Actions */}
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => onToggle(task)}
          title={
            task.isCompleted
              ? 'Nhấn để chuyển sang Chưa hoàn thành'
              : 'Nhấn để đánh dấu Hoàn thành'
          }
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer disabled:opacity-50 ${
            task.isCompleted
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-950'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500/60 dark:hover:bg-blue-950/60 dark:hover:text-blue-300'
          }`}
        >
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border transition ${
              task.isCompleted
                ? 'border-emerald-500 bg-emerald-500 text-white'
                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
            }`}
          >
            {task.isCompleted && <Check className="h-2.5 w-2.5 stroke-[3]" />}
          </span>
          <span>{statusMeta.label}</span>
        </button>

        <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Chỉnh sửa công việc"
            aria-label={`Chỉnh sửa ${task.title}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800 dark:hover:text-blue-400 cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            title="Xóa công việc"
            aria-label={`Xóa ${task.title}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <div className="mt-3">
        <h3
          className={`text-sm font-semibold leading-snug sm:text-base ${
            task.isCompleted
              ? 'text-slate-400 line-through dark:text-slate-500'
              : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {task.title}
        </h3>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-slate-400">
            {task.description}
          </p>
        )}
      </div>

      {/* Created date */}
      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
        <Clock className="h-3 w-3 shrink-0" />
        <span>Tạo lúc: {formatDateTime(task.createdAt)}</span>
      </div>

      {/* Footer: Deadline & Priority badge */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'
          }`}
          title="Hạn hoàn thành"
        >
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>{formatDateTime(task.deadline)}</span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyle.pill}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
          {priorityStyle.label}
        </span>
      </div>
    </article>
  );
}
