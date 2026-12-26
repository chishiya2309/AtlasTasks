import { Check, PencilSimple, Trash } from '@phosphor-icons/react';
import { Task, TaskPriority } from '../../types/task';
import {
  formatDateTime,
  formatRelativeDeadline,
  isTaskOverdue,
} from '../../utils/date';

const PRIORITY_BADGE: Record<TaskPriority, { label: string; className: string }> = {
  High: { label: 'Cao', className: 'border-red-200 bg-red-50 text-red-700' },
  Medium: { label: 'Trung bình', className: 'border-amber-200 bg-amber-50 text-amber-800' },
  Low: { label: 'Thấp', className: 'border-sky-200 bg-sky-50 text-sky-700' },
};

interface TaskListViewProps {
  tasks: Task[];
  now: Date;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskListView({
  tasks,
  now,
  onToggle,
  onEdit,
  onDelete,
}: TaskListViewProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="w-12 px-4 py-3.5 text-center">Xong</th>
              <th className="px-4 py-3.5">Tên công việc</th>
              <th className="px-4 py-3.5">Ngày tạo</th>
              <th className="px-4 py-3.5">Hạn hoàn thành</th>
              <th className="px-4 py-3.5">Ưu tiên</th>
              <th className="px-4 py-3.5">Trạng thái</th>
              <th className="w-24 px-4 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task, now);
              const relative = formatRelativeDeadline(task, now);
              const priority = PRIORITY_BADGE[task.priority];

              const statusBadge = task.isCompleted
                ? { label: 'Đã hoàn thành', className: 'bg-emerald-50 text-emerald-700' }
                : overdue
                  ? { label: 'Quá hạn', className: 'bg-red-50 text-red-700' }
                  : task.status === 'in_progress'
                    ? { label: 'Đang làm', className: 'bg-blue-50 text-blue-700' }
                    : { label: 'Cần làm', className: 'bg-slate-100 text-slate-700' };

              return (
                <tr
                  key={task.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => onToggle(task)}
                      aria-label={
                        task.isCompleted
                          ? `Bỏ hoàn thành ${task.title}`
                          : `Hoàn thành ${task.title}`
                      }
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        task.isCompleted
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-transparent hover:border-blue-500'
                      }`}
                    >
                      <Check size={12} weight="bold" />
                    </button>
                  </td>

                  <td className="max-w-xs px-4 py-3.5">
                    <p
                      className={`font-semibold ${
                        task.isCompleted
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {task.description}
                      </p>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-500">
                    {formatDateTime(task.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="font-mono text-xs text-slate-700">
                      {formatDateTime(task.deadline)}
                    </div>
                    <span
                      className={`mt-0.5 inline-block text-[11px] font-medium ${
                        relative.tone === 'overdue'
                          ? 'text-red-600'
                          : relative.tone === 'soon'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {relative.label}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priority.className}`}
                    >
                      {priority.label}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
                    >
                      {statusBadge.label}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        aria-label={`Sửa ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <PencilSimple size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        aria-label={`Xóa ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash size={16} />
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
