import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createTaskApi,
  deleteTaskApi,
  fetchTasks,
  fetchTaskStats,
  getApiErrorMessage,
  toggleTaskApi,
  updateTaskApi,
} from '../services/taskApi';
import {
  CreateTaskPayload,
  Task,
  TaskFilter,
  TaskPriority,
  TaskSort,
  TaskStats,
  TaskStatus,
  UpdateTaskPayload,
} from '../types/task';

const INITIAL_STATS: TaskStats = {
  total: 0,
  completed: 0,
  incomplete: 0,
  overdue: 0,
  inProgress: 0,
  dueSoon: 0,
};

interface UseTasksOptions {
  onNotify: (message: string, type: 'success' | 'error') => void;
}

export function useTasks({ onNotify }: UseTasksOptions) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>(INITIAL_STATS);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [priority, setPriority] = useState<'all' | TaskPriority>('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState<TaskSort>('deadline_asc');
  const [isLoading, setIsLoading] = useState(true);
  const [isSlowLoading, setIsSlowLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(
    async (silent = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!silent) {
        setIsLoading(true);
        setError(null);
      }

      const slowTimer = window.setTimeout(() => {
        if (!silent) setIsSlowLoading(true);
      }, 4000);

      try {
        const [taskList, taskStats] = await Promise.all([
          fetchTasks(
            { filter, priority, search: debouncedSearch, sort },
            controller.signal
          ),
          fetchTaskStats(controller.signal),
        ]);
        setTasks(taskList);
        setStats(taskStats);
        setError(null);
      } catch (err) {
        const message = getApiErrorMessage(err);
        if (message) {
          setError(message);
        }
      } finally {
        window.clearTimeout(slowTimer);
        setIsLoading(false);
        setIsSlowLoading(false);
      }
    },
    [filter, priority, debouncedSearch, sort]
  );

  useEffect(() => {
    void loadData(false);
    return () => abortRef.current?.abort();
  }, [loadData]);

  // Refresh relative deadlines & overdue status every 60 seconds without page reload
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
      void loadData(true);
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [loadData]);

  const createTask = useCallback(
    async (payload: CreateTaskPayload) => {
      try {
        await createTaskApi(payload);
        onNotify('Đã thêm công việc mới', 'success');
        await loadData(true);
      } catch (err) {
        const message = getApiErrorMessage(err) || 'Không thể thêm công việc';
        onNotify(message, 'error');
        throw err;
      }
    },
    [loadData, onNotify]
  );

  const updateTask = useCallback(
    async (id: string, payload: UpdateTaskPayload) => {
      try {
        await updateTaskApi(id, payload);
        onNotify('Đã cập nhật công việc', 'success');
        await loadData(true);
      } catch (err) {
        const message = getApiErrorMessage(err) || 'Không thể cập nhật công việc';
        onNotify(message, 'error');
        throw err;
      }
    },
    [loadData, onNotify]
  );

  const toggleTask = useCallback(
    async (task: Task) => {
      const previous = tasks;
      setTasks((curr) =>
        curr.map((item) =>
          item.id === task.id
            ? {
                ...item,
                isCompleted: !item.isCompleted,
                status: !item.isCompleted ? 'completed' : 'todo',
              }
            : item
        )
      );

      try {
        await toggleTaskApi(task.id);
        onNotify(
          task.isCompleted
            ? 'Đã chuyển sang chưa hoàn thành'
            : 'Đã đánh dấu hoàn thành',
          'success'
        );
        await loadData(true);
      } catch (err) {
        setTasks(previous);
        onNotify(
          getApiErrorMessage(err) || 'Không thể đổi trạng thái công việc',
          'error'
        );
      }
    },
    [loadData, onNotify, tasks]
  );

  const changeTaskStatus = useCallback(
    async (task: Task, status: TaskStatus) => {
      const previous = tasks;
      setTasks((curr) =>
        curr.map((item) =>
          item.id === task.id
            ? { ...item, status, isCompleted: status === 'completed' }
            : item
        )
      );

      try {
        await updateTaskApi(task.id, { status });
        onNotify('Đã cập nhật trạng thái', 'success');
        await loadData(true);
      } catch (err) {
        setTasks(previous);
        onNotify(
          getApiErrorMessage(err) || 'Không thể chuyển trạng thái',
          'error'
        );
      }
    },
    [loadData, onNotify, tasks]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      try {
        await deleteTaskApi(id);
        onNotify('Đã xóa công việc', 'success');
        await loadData(true);
      } catch (err) {
        const message = getApiErrorMessage(err) || 'Không thể xóa công việc';
        onNotify(message, 'error');
        throw err;
      }
    },
    [loadData, onNotify]
  );

  const resetFilters = useCallback(() => {
    setFilter('all');
    setPriority('all');
    setSearch('');
    setSort('deadline_asc');
  }, []);

  return {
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
    reload: () => void loadData(false),
    createTask,
    updateTask,
    toggleTask,
    changeTaskStatus,
    deleteTask,
    resetFilters,
  };
}
