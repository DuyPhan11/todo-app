import { Plus } from 'lucide-react';
import { isTaskOverdue } from '../utils/taskUtils';
import TaskCard from './TaskCard';

export default function TaskBoard({
  tasks,
  filter,
  onToggle,
  onEdit,
  onDelete,
  onOpenCreate,
  busyTaskId,
}) {
  const todoTasks = tasks.filter((t) => !t.isCompleted && !isTaskOverdue(t));
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t));
  const completedTasks = tasks.filter((t) => t.isCompleted);

  const allColumns = [
    {
      key: 'todo',
      title: 'Chưa hoàn thành',
      badgeClass: 'bg-slate-900 text-white dark:bg-slate-700 dark:text-slate-100',
      items: todoTasks,
      showAdd: true,
    },
    {
      key: 'overdue',
      title: 'Quá hạn',
      badgeClass: 'bg-rose-600 text-white',
      items: overdueTasks,
      showAdd: false,
    },
    {
      key: 'completed',
      title: 'Đã hoàn thành',
      badgeClass: 'bg-emerald-600 text-white',
      items: completedTasks,
      showAdd: false,
    },
  ];

  // When a specific status filter is active, highlight relevant columns
  const columns =
    filter === 'completed'
      ? allColumns.filter((c) => c.key === 'completed')
      : filter === 'overdue'
      ? allColumns.filter((c) => c.key === 'overdue')
      : filter === 'incomplete'
      ? allColumns.filter((c) => c.key === 'todo' || c.key === 'overdue')
      : allColumns;

  return (
    <div
      className={`grid gap-4 ${
        columns.length === 1
          ? 'grid-cols-1 max-w-xl'
          : columns.length === 2
          ? 'grid-cols-1 md:grid-cols-2'
          : 'grid-cols-1 lg:grid-cols-3'
      }`}
    >
      {columns.map((col) => (
        <section
          key={col.key}
          className="flex flex-col rounded-2xl border border-slate-200/70 bg-slate-100/70 p-3.5 transition-colors dark:border-slate-800 dark:bg-slate-900/60"
        >
          {/* Column Header */}
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold shadow-2xs ${col.badgeClass}`}
              >
                {col.title}
              </span>
              <span className="flex h-6 min-w-6 items-center justify-center rounded-md border border-slate-200 bg-white px-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {col.items.length}
              </span>
            </div>

            {col.showAdd && (
              <button
                type="button"
                onClick={onOpenCreate}
                title="Thêm công việc mới"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Cards */}
          {col.items.length === 0 ? (
            <div className="flex min-h-28 items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/50 p-4 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-500">
              Không có công việc nào trong mục này
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {col.items.map((task) => (
                <TaskCard
                  key={task._id || task.id}
                  task={task}
                  onToggle={onToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  isBusy={busyTaskId === (task._id || task.id)}
                />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
