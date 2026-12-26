import { Funnel, Kanban, ListBullets, ArrowsDownUp } from '@phosphor-icons/react';
import { TaskFilter, TaskPriority, TaskSort, ViewMode } from '../../types/task';

interface FilterBarProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  filter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  priority: 'all' | TaskPriority;
  onPriorityChange: (priority: 'all' | TaskPriority) => void;
  sort: TaskSort;
  onSortChange: (sort: TaskSort) => void;
  resultCount: number;
}

const FILTER_OPTIONS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'incomplete', label: 'Chưa hoàn thành' },
  { value: 'completed', label: 'Đã hoàn thành' },
  { value: 'high', label: 'Ưu tiên cao' },
  { value: 'overdue', label: 'Quá hạn' },
];

export function FilterBar({
  viewMode,
  onViewModeChange,
  filter,
  onFilterChange,
  priority,
  onPriorityChange,
  sort,
  onSortChange,
  resultCount,
}: FilterBarProps) {
  return (
    <section
      aria-label="Bộ lọc và chế độ hiển thị"
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Chế độ xem"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('board')}
            aria-pressed={viewMode === 'board'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'board'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Kanban size={15} weight={viewMode === 'board' ? 'fill' : 'regular'} />
            <span>Bảng Kanban</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ListBullets size={15} weight={viewMode === 'list' ? 'bold' : 'regular'} />
            <span>Danh sách</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onFilterChange(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
          <Funnel size={14} className="text-slate-400" />
          <span className="sr-only">Lọc theo mức độ ưu tiên</span>
          <select
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value as 'all' | TaskPriority)}
            className="bg-transparent font-medium text-slate-800 focus:outline-none"
          >
            <option value="all">Mọi ưu tiên</option>
            <option value="High">Ưu tiên Cao</option>
            <option value="Medium">Trung bình</option>
            <option value="Low">Thấp</option>
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
          <ArrowsDownUp size={14} className="text-slate-400" />
          <span className="sr-only">Sắp xếp công việc</span>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as TaskSort)}
            className="bg-transparent font-medium text-slate-800 focus:outline-none"
          >
            <option value="deadline_asc">Hạn gần nhất</option>
            <option value="deadline_desc">Hạn xa nhất</option>
            <option value="priority_desc">Ưu tiên cao nhất</option>
            <option value="created_desc">Mới tạo nhất</option>
          </select>
        </label>

        <span className="ml-1 font-mono text-xs text-slate-500">
          {resultCount} kết quả
        </span>
      </div>
    </section>
  );
}
