import { useCallback, useRef, useState } from 'react';
import {
  EmptyState,
  ErrorState,
  TaskLoadingSkeleton,
} from './components/common/EmptyState';
import { ToastContainer, ToastItem } from './components/common/Toast';
import { FilterBar } from './components/filters/FilterBar';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { StatsBar } from './components/stats/StatsBar';
import { DeleteConfirmModal } from './components/tasks/DeleteConfirmModal';
import { KanbanBoard } from './components/tasks/KanbanBoard';
import { TaskFormModal } from './components/tasks/TaskFormModal';
import { TaskListView } from './components/tasks/TaskListView';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useTasks } from './hooks/useTasks';
import { CreateTaskPayload, Task, TaskStatus, ViewMode } from './types/task';

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastIdRef = useRef(0);

  const notify = useCallback((message: string, type: 'success' | 'error') => {
    const id = ++toastIdRef.current;
    setToasts((curr) => [...curr, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((curr) => curr.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((curr) => curr.filter((t) => t.id !== id));
  }, []);

  const {
    tasks,
    stats,
    filter,
    setFilter,
    priority,
    setPriority,
    search,
    setSearch,
    sort,
    setSort,
    isLoading,
    isSlowLoading,
    error,
    now,
    reload,
    createTask,
    updateTask,
    toggleTask,
    changeTaskStatus,
    deleteTask,
    resetFilters,
  } = useTasks({ onNotify: notify });

  const openCreateModal = useCallback((status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setDefaultStatus(status);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  }, []);

  const closeModals = useCallback(() => {
    setFormOpen(false);
    setEditingTask(null);
    setDeletingTask(null);
    setSidebarOpen(false);
  }, []);

  useKeyboardShortcuts({
    onNewTask: () => openCreateModal('todo'),
    onFocusSearch: () => searchInputRef.current?.focus(),
    onEscape: closeModals,
  });

  const handleFormSubmit = async (payload: CreateTaskPayload) => {
    if (editingTask) {
      await updateTask(editingTask.id, payload);
    } else {
      await createTask(payload);
    }
  };

  const hasActiveFilter =
    filter !== 'all' || priority !== 'all' || search.trim().length > 0;

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900">
      <Sidebar
        activeFilter={filter}
        stats={stats}
        onSelectFilter={setFilter}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-[100dvh] flex-col">
        <TopBar
          search={search}
          onSearchChange={setSearch}
          searchInputRef={searchInputRef}
          onCreateNew={() => openCreateModal('todo')}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 p-4 sm:p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Công việc của tôi
              </h1>
              <p className="text-sm text-slate-500">
                Theo dõi tiến độ, mức độ ưu tiên và thời hạn hoàn thành hằng ngày.
              </p>
            </div>
          </div>

          <StatsBar
            stats={stats}
            activeFilter={filter}
            onSelectFilter={setFilter}
          />

          <FilterBar
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            filter={filter}
            onFilterChange={setFilter}
            priority={priority}
            onPriorityChange={setPriority}
            sort={sort}
            onSortChange={setSort}
            resultCount={tasks.length}
          />

          {isLoading ? (
            <TaskLoadingSkeleton isSlowLoading={isSlowLoading} />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : tasks.length === 0 ? (
            <EmptyState
              hasActiveFilter={hasActiveFilter}
              onCreateNew={() => openCreateModal('todo')}
              onResetFilters={resetFilters}
            />
          ) : viewMode === 'board' ? (
            <KanbanBoard
              tasks={tasks}
              now={now}
              onToggle={toggleTask}
              onEdit={openEditModal}
              onDelete={setDeletingTask}
              onStatusChange={changeTaskStatus}
              onQuickCreate={openCreateModal}
            />
          ) : (
            <TaskListView
              tasks={tasks}
              now={now}
              onToggle={toggleTask}
              onEdit={openEditModal}
              onDelete={setDeletingTask}
            />
          )}
        </main>
      </div>

      <TaskFormModal
        isOpen={formOpen}
        editingTask={editingTask}
        defaultStatus={defaultStatus}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmModal
        task={deletingTask}
        onClose={() => setDeletingTask(null)}
        onConfirm={deleteTask}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
