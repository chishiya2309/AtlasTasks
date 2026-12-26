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
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:border-slate-300 hover:shadow-md ${
        relative.tone === 'overdue'
          ? 'border-red-200/90'
          : 'border-slate-200'
      }`}
    >
      <div>
        <div className="flex items-start gap-2.5">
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
            title={task.title}
            className={`min-w-0 flex-1 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug break-words ${
              task.isCompleted
                ? 'text-slate-400 line-through'
                : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>
        </div>

        <p
          title={task.description || undefined}
          className="mt-2 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-slate-500"
        >
          {task.description}
        </p>
      </div>

      <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
            <CalendarBlank size={14} className="shrink-0 text-slate-400" />
            <span className="font-mono text-[11px] whitespace-nowrap">
              {formatShortDate(task.deadline)}
            </span>
          </div>

          <span
            className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold ${deadlineToneClass}`}
          >
            {relative.label}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${priorityStyle.className}`}
          >
            {priorityStyle.label}
          </span>
          <span className="whitespace-nowrap font-mono text-[11px] text-slate-400">
            Tạo: {formatShortDate(task.createdAt)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <select
            aria-label={`Chuyển trạng thái của ${task.title}`}
            value={task.isCompleted ? 'completed' : task.status}
            onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="todo">Cần làm</option>
            <option value="in_progress">Đang làm</option>
            <option value="completed">Hoàn thành</option>
          </select>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Sửa công việc ${task.title}`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
            >
              <PencilSimple size={16} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Xóa công việc ${task.title}`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash size={16} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
