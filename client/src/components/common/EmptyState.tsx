import {
  ArrowClockwise,
  ClipboardText,
  Plus,
  WarningCircle,
} from '@phosphor-icons/react';

interface LoadingSkeletonProps {
  isSlowLoading: boolean;
}

export function TaskLoadingSkeleton({ isSlowLoading }: LoadingSkeletonProps) {
  return (
    <div className="space-y-4">
      {isSlowLoading && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <ArrowClockwise size={18} className="shrink-0 animate-spin text-amber-700" />
          <span>
            Máy chủ đang khởi động lại (cold start trên Render có thể mất 20–40 giây). Vui lòng đợi trong giây lát...
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, colIdx) => (
          <div
            key={colIdx}
            className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3 space-y-3"
          >
            <div className="h-7 w-28 animate-pulse rounded-full bg-slate-200" />
            {Array.from({ length: 2 }).map((__, cardIdx) => (
              <div
                key={cardIdx}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="flex items-center justify-between pt-2">
                  <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                  <div className="h-5 w-16 animate-pulse rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/70 p-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <WarningCircle size={26} weight="duotone" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">
        Không tải được danh sách công việc
      </h3>
      <p className="mt-1 text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        <ArrowClockwise size={16} />
        Thử lại
      </button>
    </div>
  );
}

interface EmptyStateProps {
  hasActiveFilter: boolean;
  onCreateNew: () => void;
  onResetFilters: () => void;
}

export function EmptyState({
  hasActiveFilter,
  onCreateNew,
  onResetFilters,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <ClipboardText size={28} weight="duotone" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">
        {hasActiveFilter
          ? 'Không tìm thấy công việc phù hợp'
          : 'Chưa có công việc nào'}
      </h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
        {hasActiveFilter
          ? 'Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm để xem toàn bộ danh sách công việc.'
          : 'Tạo công việc đầu tiên để theo dõi thời hạn, mức độ ưu tiên và tiến độ hoàn thành.'}
      </p>
      <div className="mt-5 flex items-center justify-center gap-3">
        {hasActiveFilter ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Xóa bộ lọc
          </button>
        ) : null}
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={16} weight="bold" />
          Tạo công việc mới
        </button>
      </div>
    </div>
  );
}
