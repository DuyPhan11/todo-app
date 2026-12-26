import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  getDefaultDeadlineValue,
  PRIORITY_OPTIONS,
  PRIORITY_STYLES,
  toDatetimeLocalValue,
} from '../utils/taskUtils';

export default function TaskModal({ isOpen, task, onClose, onSubmit, isSubmitting }) {
  const isEditing = Boolean(task);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setDeadline(toDatetimeLocalValue(task.deadline));
      setPriority(task.priority || 'Medium');
    } else {
      setTitle('');
      setDescription('');
      setDeadline(getDefaultDeadlineValue());
      setPriority('Medium');
    }
    setError('');
  }, [isOpen, task]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Vui lòng nhập tên công việc.');
      return;
    }
    if (!deadline) {
      setError('Vui lòng chọn hạn hoàn thành.');
      return;
    }
    const parsedDeadline = new Date(deadline);
    if (Number.isNaN(parsedDeadline.getTime())) {
      setError('Hạn hoàn thành không hợp lệ.');
      return;
    }

    setError('');
    try {
      await onSubmit({
        title: trimmedTitle,
        description: description.trim(),
        deadline: parsedDeadline.toISOString(),
        priority,
      });
    } catch (err) {
      setError(err.message || 'Không thể lưu công việc.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px] dark:bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 id="task-modal-title" className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {isEditing ? 'Cập nhật công việc' : 'Thêm công việc mới'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditing
                ? 'Chỉnh sửa thông tin, thời hạn hoặc mức độ ưu tiên.'
                : 'Điền đầy đủ thông tin công việc cần theo dõi.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Tên công việc <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Thiết kế giao diện Dashboard"
              maxLength={200}
              autoFocus
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Mô tả nội dung
            </label>
            <textarea
              id="task-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nhập chi tiết yêu cầu công việc..."
              maxLength={2000}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-deadline" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Hạn hoàn thành <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Mức độ ưu tiên
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {PRIORITY_OPTIONS.map((option) => {
                  const active = priority === option;
                  const style = PRIORITY_STYLES[option];
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setPriority(option)}
                      className={`rounded-xl border px-2.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? `${style.pill} ring-2 ring-blue-500/20`
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting
                ? 'Đang lưu...'
                : isEditing
                ? 'Lưu thay đổi'
                : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
