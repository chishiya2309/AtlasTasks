import { Plus } from '@phosphor-icons/react';
import { useState } from 'react';
import { Task, TaskStatus } from '../../types/task';
import { isTaskOverdue } from '../../utils/date';
import { TaskCard } from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  now: Date;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onQuickCreate: (status: TaskStatus) => void;
}

type ColumnKey = 'todo' | 'in_progress' | 'completed' | 'overdue';

const COLUMNS: Array<{
  key: ColumnKey;
  title: string;
  pillClass: string;
  dropStatus?: TaskStatus;
}> = [
  {
    key: 'todo',
    title: 'Cần làm',
    pillClass: 'bg-slate-900 text-white',
    dropStatus: 'todo',
  },
  {
    key: 'in_progress',
    title: 'Đang làm',
    pillClass: 'bg-blue-600 text-white',
    dropStatus: 'in_progress',
  },
  {
    key: 'completed',
    title: 'Hoàn thành',
    pillClass: 'bg-emerald-600 text-white',
    dropStatus: 'completed',
  },
  {
    key: 'overdue',
    title: 'Quá hạn',
    pillClass: 'bg-red-600 text-white',
  },
];

export function KanbanBoard({
  tasks,
  now,
  onToggle,
  onEdit,
  onDelete,
  onStatusChange,
  onQuickCreate,
}: KanbanBoardProps) {
  const [dragOverCol, setDragOverCol] = useState<ColumnKey | null>(null);

  const grouped: Record<ColumnKey, Task[]> = {
    todo: [],
    in_progress: [],
    completed: [],
    overdue: [],
  };

  for (const task of tasks) {
    if (task.isCompleted) {
      grouped.completed.push(task);
    } else if (isTaskOverdue(task, now)) {
      grouped.overdue.push(task);
    } else if (task.status === 'in_progress') {
      grouped.in_progress.push(task);
    } else {
      grouped.todo.push(task);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 items-start">
      {COLUMNS.map((col) => {
        const items = grouped[col.key];
        const canDrop = Boolean(col.dropStatus);
        const isHighlighted = dragOverCol === col.key && canDrop;

        return (
          <section
            key={col.key}
            aria-label={`Cột ${col.title}`}
            onDragOver={(e) => {
              if (!canDrop) return;
              e.preventDefault();
              setDragOverCol(col.key);
            }}
            onDragLeave={() => {
              if (dragOverCol === col.key) setDragOverCol(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverCol(null);
              if (!col.dropStatus) return;
              const taskId = e.dataTransfer.getData('text/plain');
              const dragged = tasks.find((t) => t.id === taskId);
              if (dragged) {
                onStatusChange(dragged, col.dropStatus);
              }
            }}
            className={`rounded-2xl border p-3 transition-colors ${
              isHighlighted
                ? 'border-blue-400 bg-blue-50/70'
                : 'border-slate-200/80 bg-slate-100/70'
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${col.pillClass}`}
                >
                  {col.title}
                </span>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-md border border-slate-200 bg-white px-1.5 font-mono text-xs font-semibold text-slate-700">
                  {items.length}
                </span>
              </div>

              {col.dropStatus && (
                <button
                  type="button"
                  onClick={() => onQuickCreate(col.dropStatus!)}
                  aria-label={`Thêm nhanh vào ${col.title}`}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900"
                >
                  <Plus size={15} weight="bold" />
                </button>
              )}
            </div>

            <div className="space-y-3 min-h-[120px]">
              {items.length === 0 ? (
                <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-slate-300/80 bg-white/50 px-4 text-center text-xs text-slate-400">
                  {col.key === 'overdue'
                    ? 'Không có công việc quá hạn'
                    : 'Chưa có công việc — kéo thả vào đây hoặc nhấn +'}
                </div>
              ) : (
                items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    now={now}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
