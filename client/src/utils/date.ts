import { Task } from '../types/task';

export function isTaskOverdue(task: Pick<Task, 'isCompleted' | 'deadline'>, now = new Date()): boolean {
  if (task.isCompleted) return false;
  return new Date(task.deadline).getTime() < now.getTime();
}

export function isTaskDueSoon(task: Pick<Task, 'isCompleted' | 'deadline'>, now = new Date()): boolean {
  if (task.isCompleted) return false;
  const diffMs = new Date(task.deadline).getTime() - now.getTime();
  return diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeDeadline(
  task: Pick<Task, 'isCompleted' | 'deadline'>,
  now = new Date()
): { label: string; tone: 'completed' | 'overdue' | 'soon' | 'normal' } {
  if (task.isCompleted) {
    return { label: 'Đã hoàn thành', tone: 'completed' };
  }

  const diffMs = new Date(task.deadline).getTime() - now.getTime();
  const absMinutes = Math.round(Math.abs(diffMs) / 60_000);
  const absHours = Math.round(Math.abs(diffMs) / 3_600_000);
  const absDays = Math.floor(Math.abs(diffMs) / 86_400_000);

  if (diffMs < 0) {
    if (absMinutes < 60) return { label: `Quá hạn ${Math.max(1, absMinutes)} phút`, tone: 'overdue' };
    if (absHours < 24) return { label: `Quá hạn ${absHours} giờ`, tone: 'overdue' };
    return { label: `Quá hạn ${absDays} ngày`, tone: 'overdue' };
  }

  if (absMinutes < 60) return { label: `Còn ${Math.max(1, absMinutes)} phút`, tone: 'soon' };
  if (absHours < 24) return { label: `Còn ${absHours} giờ`, tone: 'soon' };
  if (absDays === 1) return { label: 'Ngày mai', tone: 'normal' };
  return { label: `Còn ${absDays} ngày`, tone: 'normal' };
}

export function toDateTimeLocalValue(iso?: string): string {
  const date = iso ? new Date(iso) : getDefaultDeadlineDate();
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getDefaultDeadlineDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(23, 59, 0, 0);
  return date;
}
