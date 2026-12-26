import {
  CheckCircle,
  ClockCountdown,
  Fire,
  ListChecks,
  SquaresFour,
  WarningOctagon,
  X,
} from '@phosphor-icons/react';
import { TaskFilter, TaskStats } from '../../types/task';

interface SidebarProps {
  activeFilter: TaskFilter;
  stats: TaskStats;
  onSelectFilter: (filter: TaskFilter) => void;
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS: Array<{
  id: TaskFilter;
  label: string;
  icon: typeof SquaresFour;
  badgeKey?: keyof TaskStats;
  danger?: boolean;
}> = [
  { id: 'all', label: 'Tất cả công việc', icon: SquaresFour, badgeKey: 'total' },
  { id: 'incomplete', label: 'Chưa hoàn thành', icon: ListChecks, badgeKey: 'incomplete' },
  { id: 'completed', label: 'Đã hoàn thành', icon: CheckCircle, badgeKey: 'completed' },
  { id: 'high', label: 'Ưu tiên cao', icon: Fire },
  { id: 'overdue', label: 'Quá hạn', icon: WarningOctagon, badgeKey: 'overdue', danger: true },
];

export function Sidebar({
  activeFilter,
  stats,
  onSelectFilter,
  isOpen,
  onClose,
}: SidebarProps) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-base shadow-sm">
            A
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              Atlas Tasks
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Quản lý công việc
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thanh điều hướng"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav aria-label="Bộ lọc chính" className="flex-1 space-y-1 p-3 overflow-y-auto">
        <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Không gian làm việc
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeFilter === item.id;
          const count = item.badgeKey ? stats[item.badgeKey] : undefined;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectFilter(item.id);
                onClose();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  size={18}
                  weight={isActive ? 'fill' : 'regular'}
                  className={
                    item.danger && !isActive ? 'text-red-500' : undefined
                  }
                />
                <span>{item.label}</span>
              </span>
              {count !== undefined && (
                <span
                  className={`font-mono text-xs px-2 py-0.5 rounded-full ${
                    item.danger && count > 0
                      ? 'bg-red-100 text-red-700 font-semibold'
                      : isActive
                        ? 'bg-blue-100 text-blue-700 font-semibold'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>Tiến độ hoàn thành</span>
            <span className="font-mono text-emerald-700">{completionRate}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          {stats.dueSoon > 0 && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <ClockCountdown size={15} weight="fill" />
              <span>{stats.dueSoon} việc sắp đến hạn (24h)</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
          <span>Tạo nhanh: <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700">N</kbd></span>
          <span>Tìm: <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700">Ctrl+K</kbd></span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {content}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
