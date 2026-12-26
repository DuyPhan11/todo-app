import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Plus, RefreshCw } from 'lucide-react';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import StatsSection from './components/StatsSection';
import TaskBoard from './components/TaskBoard';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import Toast from './components/Toast';
import {
  createTask,
  deleteTask,
  fetchTasks,
  toggleTaskCompletion,
  updateTask,
} from './services/api';

const EMPTY_STATS = {
  total: 0,
  completed: 0,
  incomplete: 0,
  overdue: 0,
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filter, setFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('board');

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingTask, setDeletingTask] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);

  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(() => {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchTasks({
        filter,
        priority: priorityFilter,
        search: debouncedSearch,
      });
      setTasks(data.tasks || []);
      setStats(data.stats || EMPTY_STATS);
    } catch (err) {
      setLoadError(err.message || 'Không thể tải danh sách công việc.');
    } finally {
      setLoading(false);
    }
  }, [filter, priorityFilter, debouncedSearch]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingTask) {
        const res = await updateTask(editingTask._id || editingTask.id, payload);
        showToast(res.message || 'Cập nhật công việc thành công.');
      } else {
        const res = await createTask(payload);
        showToast(res.message || 'Thêm công việc thành công.');
      }
      setIsModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleCompletion = async (task) => {
    const id = task._id || task.id;
    setBusyTaskId(id);
    try {
      const res = await toggleTaskCompletion(id);
      showToast(res.message || 'Đã cập nhật trạng thái công việc.');
      await loadTasks();
    } catch (err) {
      showToast(err.message || 'Không thể đổi trạng thái công việc.', 'error');
    } finally {
      setBusyTaskId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    const id = deletingTask._id || deletingTask.id;
    setIsDeleting(true);
    try {
      const res = await deleteTask(id);
      showToast(res.message || 'Đã xóa công việc.');
      setDeletingTask(null);
      await loadTasks();
    } catch (err) {
      showToast(err.message || 'Không thể xóa công việc.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        search={search}
        onSearchChange={setSearch}
        onOpenCreate={handleOpenCreate}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              My Tasks
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Theo dõi tiến độ, mức độ ưu tiên và hạn hoàn thành công việc của bạn.
            </p>
          </div>
          <button
            type="button"
            onClick={loadTasks}
            disabled={loading}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50 sm:self-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>

        {/* Statistics Cards */}
        <StatsSection
          stats={stats}
          activeFilter={filter}
          onSelectFilter={(val) => setFilter(val)}
        />

        {/* Filter & View Switcher */}
        <FilterBar
          filter={filter}
          onFilterChange={setFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {/* Content Area */}
        {loadError ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs dark:border-rose-800/70 dark:bg-slate-900">
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">{loadError}</p>
            <button
              type="button"
              onClick={loadTasks}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Thử lại
            </button>
          </div>
        ) : loading && tasks.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-5 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
                <div className="mt-4 h-20 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
                <div className="mt-3 h-20 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <ClipboardList className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
              Chưa có công việc nào phù hợp
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {filter !== 'all' || priorityFilter || debouncedSearch
                ? 'Thử xóa bộ lọc hoặc từ khóa tìm kiếm để xem toàn bộ công việc.'
                : 'Hãy tạo công việc đầu tiên để bắt đầu quản lý tiến độ và thời hạn.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {(filter !== 'all' || priorityFilter || debouncedSearch) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilter('all');
                    setPriorityFilter('');
                    setSearch('');
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  Xóa bộ lọc
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Thêm công việc mới
              </button>
            </div>
          </div>
        ) : viewMode === 'board' ? (
          <TaskBoard
            tasks={tasks}
            filter={filter}
            onToggle={handleToggleCompletion}
            onEdit={handleOpenEdit}
            onDelete={setDeletingTask}
            onOpenCreate={handleOpenCreate}
            busyTaskId={busyTaskId}
          />
        ) : (
          <TaskList
            tasks={tasks}
            onToggle={handleToggleCompletion}
            onEdit={handleOpenEdit}
            onDelete={setDeletingTask}
            busyTaskId={busyTaskId}
          />
        )}
      </main>

      <TaskModal
        isOpen={isModalOpen}
        task={editingTask}
        onClose={handleCloseModal}
        onSubmit={handleSaveTask}
        isSubmitting={isSubmitting}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onCancel={() => !isDeleting && setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
