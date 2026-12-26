import {
  CheckCircle,
  ClipboardText,
  HourglassMedium,
  WarningOctagon,
} from '@phosphor-icons/react';
import { TaskFilter, TaskStats } from '../../types/task';

interface StatsBarProps {
  stats: TaskStats;
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
}

export function StatsBar({ stats, activeFilter, onSelectFilter }: StatsBarProps) {
  const completionPct =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const cards: Array<{
    filter: TaskFilter;
    label: string;
    value: number;
    subtext: string;
    icon: typeof ClipboardText;
    iconBox: string;
    activeRing: string;
  }> = [
    {
      filter: 'all',
      label: 'Tổng công việc',
      value: stats.total,
      subtext: `${stats.inProgress} đang thực hiện`,
      icon: ClipboardText,
      iconBox: 'bg-slate-100 text-slate-700',
      activeRing: 'border-slate-900 ring-2 ring-slate-900/10',
    },
    {
      filter: 'completed',
      label: 'Đã hoàn thành',
      value: stats.completed,
      subtext: `${completionPct}% tổng số việc`,
      icon: CheckCircle,
      iconBox: 'bg-emerald-50 text-emerald-700',
      activeRing: 'border-emerald-600 ring-2 ring-emerald-600/15',
    },
    {
      filter: 'incomplete',
      label: 'Chưa hoàn thành',
      value: stats.incomplete,
      subtext:
        stats.dueSoon > 0
          ? `${stats.dueSoon} sắp đến hạn`
          : 'Đang theo đúng tiến độ',
      icon: HourglassMedium,
      iconBox: 'bg-blue-50 text-blue-700',
      activeRing: 'border-blue-600 ring-2 ring-blue-600/15',
    },
    {
      filter: 'overdue',
      label: 'Quá hạn',
      value: stats.overdue,
      subtext: stats.overdue > 0 ? 'Cần ưu tiên xử lý ngay' : 'Không có việc trễ hạn',
      icon: WarningOctagon,
      iconBox: 'bg-red-50 text-red-600',
      activeRing: 'border-red-600 ring-2 ring-red-600/15',
    },
  ];

  return (
    <section
      aria-label="Thống kê công việc"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.filter;
        return (
          <button
            key={card.filter}
            type="button"
            onClick={() => onSelectFilter(card.filter)}
            className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left transition-all hover:border-slate-300 hover:shadow-sm ${
              isActive ? card.activeRing : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {card.label}
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${card.iconBox}`}
              >
                <Icon size={18} weight="duotone" />
              </span>
            </div>
            <div className="mt-3">
              <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {card.value}
              </span>
              <p className="mt-1 text-xs text-slate-500">{card.subtext}</p>
            </div>
          </button>
        );
      })}
    </section>
  );
}
