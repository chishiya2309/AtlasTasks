import { Warning, X } from '@phosphor-icons/react';
import { FormEvent, useEffect, useState } from 'react';
import {
  CreateTaskPayload,
  Task,
  TaskPriority,
  TaskStatus,
} from '../../types/task';
import { toDateTimeLocalValue } from '../../utils/date';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultStatus?: TaskStatus;
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  defaultStatus = 'todo',
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDeadline(toDateTimeLocalValue(editingTask.deadline));
      setPriority(editingTask.priority);
      setStatus(editingTask.isCompleted ? 'completed' : editingTask.status);
    } else {
      setTitle('');
      setDescription('');
      setDeadline(toDateTimeLocalValue());
      setPriority('Medium');
      setStatus(defaultStatus);
    }
    setValidationError(null);
    setIsSubmitting(false);
  }, [isOpen, editingTask, defaultStatus]);

  if (!isOpen) return null;

  const parsedDeadline = deadline ? new Date(deadline) : null;
  const isPastDeadline =
    Boolean(parsedDeadline) &&
    !Number.isNaN(parsedDeadline!.getTime()) &&
    parsedDeadline!.getTime() < Date.now() &&
    status !== 'completed';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError('Vui lòng nhập tên công việc.');
      return;
    }
    if (!deadline || Number.isNaN(Date.parse(deadline))) {
      setValidationError('Vui lòng chọn hạn hoàn thành hợp lệ.');
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    try {
      await onSubmit({
        title: trimmedTitle,
        description: description.trim(),
        deadline: new Date(deadline).toISOString(),
        priority,
        status,
        isCompleted: status === 'completed',
      });
      onClose();
    } catch {
      // Error toast is already surfaced by parent hook
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-fade-in relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 id="task-modal-title" className="text-lg font-bold text-slate-900">
            {editingTask ? 'Cập nhật công việc' : 'Thêm công việc mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {validationError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
              {validationError}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="task-title"
              className="block text-sm font-semibold text-slate-800"
            >
              Tên công việc <span className="text-red-600">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Hoàn thiện API thống kê công việc"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="task-description"
              className="block text-sm font-semibold text-slate-800"
            >
              Mô tả chi tiết
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú yêu cầu, tài liệu liên quan hoặc tiêu chí hoàn thành..."
              className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="task-deadline"
                className="block text-sm font-semibold text-slate-800"
              >
                Hạn hoàn thành <span className="text-red-600">*</span>
              </label>
              <input
                id="task-deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="task-priority"
                className="block text-sm font-semibold text-slate-800"
              >
                Mức độ ưu tiên
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="Low">Thấp (Low)</option>
                <option value="Medium">Trung bình (Medium)</option>
                <option value="High">Cao (High)</option>
              </select>
            </div>
          </div>

          {isPastDeadline && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
              <Warning size={16} weight="fill" className="mt-0.5 shrink-0 text-amber-600" />
              <span>
                Hạn hoàn thành đã qua so với hiện tại. Công việc sẽ được gắn nhãn <strong>Quá hạn</strong> sau khi lưu.
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="task-status"
              className="block text-sm font-semibold text-slate-800"
            >
              Trạng thái thực hiện
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="todo">Cần làm (Chưa hoàn thành)</option>
              <option value="in_progress">Đang làm (Chưa hoàn thành)</option>
              <option value="completed">Đã hoàn thành</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'Đang lưu...'
                : editingTask
                  ? 'Lưu thay đổi'
                  : 'Thêm công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
