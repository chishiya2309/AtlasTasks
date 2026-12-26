import {
  CalendarBlank,
  Check,
  PencilSimple,
  Trash,
} from '@phosphor-icons/react';
import { Task, TaskPriority, TaskStatus } from '../../types/task';
import { formatRelativeDeadline, formatShortDate } from '../../utils/date';

const PRIORITY_STYLES: Record<TaskPriority, { label: string; className: string }> = {
  High: {
    label: 'Cao',
    className: 'border-red-200 bg-red-50 text-red-700',
  },
  Medium: {
    label: 'Trung bình',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  Low: {
    label: 'Thấp',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
};

interface TaskCardProps {
  task: Task;
  now: Date;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

export function TaskCard({
  task,
  now,
  onToggle,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const priorityStyle = PRIORITY_STYLES[task.priority];
  const relative = formatRelativeDeadline(task, now);

  const deadlineToneClass =
    relative.tone === 'overdue'
      ? 'text-red-700 bg-red-50'
      : relative.tone === 'soon'
        ? 'text-amber-800 bg-amber-50'
        : relative.tone === 'completed'
          ? 'text-emerald-700 bg-emerald-50'
          : 'text-slate-600 bg-slate-100';

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      className={`group rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-slate-300 hover:shadow-md ${
        relative.tone === 'overdue'
          ? 'border-red-200/90'
          : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onToggle(task)}
            aria-label={
              task.isCompleted
                ? `Đánh dấu chưa hoàn thành: ${task.title}`
                : `Đánh dấu hoàn thành: ${task.title}`
            }
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              task.isCompleted
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-300 bg-white text-transparent hover:border-blue-500'
            }`}
          >
            <Check size={12} weight="bold" />
          </button>

          <h3
            className={`text-sm font-semibold leading-snug break-words ${
              task.isCompleted
                ? 'text-slate-400 line-through'
                : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Sửa công việc ${task.title}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
          >
            <PencilSimple size={15} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Xóa công việc ${task.title}`}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
          >
            <Trash size={15} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarBlank size={14} className="shrink-0 text-slate-400" />
          <span className="font-mono text-[11px]">
            {formatShortDate(task.deadline)}
          </span>
          <span
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${deadlineToneClass}`}
          >
            {relative.label}
          </span>
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${priorityStyle.className}`}
        >
          {priorityStyle.label}
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
        <span>Tạo: {formatShortDate(task.createdAt)}</span>
        <select
          aria-label={`Chuyển trạng thái của ${task.title}`}
          value={task.isCompleted ? 'completed' : task.status}
          onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
          className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
        >
          <option value="todo">Cần làm</option>
          <option value="in_progress">Đang làm</option>
          <option value="completed">Hoàn thành</option>
        </select>
      </div>
    </article>
  );
}
