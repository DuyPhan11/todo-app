import { Check, Pencil, Trash2 } from 'lucide-react';
import {
  formatDateTime,
  getTaskStatusMeta,
  isTaskOverdue,
  PRIORITY_STYLES,
} from '../utils/taskUtils';

export default function TaskList({ tasks, onToggle, onEdit, onDelete, busyTaskId }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
          <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <tr>
              <th scope="col" className="w-12 px-4 py-3.5 text-center">
                Xong
              </th>
              <th scope="col" className="px-4 py-3.5">
                Tên công việc
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Ngày tạo
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Hạn hoàn thành
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Mức độ ưu tiên
              </th>
              <th scope="col" className="px-4 py-3.5 whitespace-nowrap">
                Trạng thái
              </th>
              <th scope="col" className="px-4 py-3.5 text-right whitespace-nowrap">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
            {tasks.map((task) => {
              const id = task._id || task.id;
              const priorityStyle = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium;
              const statusMeta = getTaskStatusMeta(task);
              const overdue = isTaskOverdue(task);
              const isBusy = busyTaskId === id;

              return (
                <tr key={id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onToggle(task)}
                      aria-label={
                        task.isCompleted
                          ? `Đánh dấu ${task.title} chưa hoàn thành`
                          : `Đánh dấu ${task.title} đã hoàn thành`
                      }
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-md border transition cursor-pointer disabled:opacity-50 ${
                        task.isCompleted
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-white hover:border-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:hover:border-blue-400'
                      }`}
                    >
                      {task.isCompleted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>
                  </td>

                  <td className="max-w-xs px-4 py-3.5">
                    <p
                      className={`font-semibold ${
                        task.isCompleted
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {task.description}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap dark:text-slate-400">
                    {formatDateTime(task.createdAt)}
                  </td>

                  <td
                    className={`px-4 py-3.5 text-xs font-medium whitespace-nowrap ${
                      overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {formatDateTime(task.deadline)}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyle.pill}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
                      {priorityStyle.label}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badge}`}
                    >
                      {statusMeta.label}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-blue-950/60 dark:hover:text-blue-300 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-300 dark:hover:bg-rose-950/60 dark:hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
