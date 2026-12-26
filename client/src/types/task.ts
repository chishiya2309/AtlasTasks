export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskFilter = 'all' | 'completed' | 'incomplete' | 'high' | 'overdue';

export type TaskSort = 'deadline_asc' | 'deadline_desc' | 'created_desc' | 'priority_desc';

export type ViewMode = 'board' | 'list';

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  deadline: string;
  priority: TaskPriority;
  isCompleted: boolean;
  status: TaskStatus;
}

export interface TaskStats {
  total: number;
  completed: number;
  incomplete: number;
  overdue: number;
  inProgress: number;
  dueSoon: number;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  deadline: string;
  priority: TaskPriority;
  status?: TaskStatus;
  isCompleted?: boolean;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

export interface TaskQueryParams {
  filter: TaskFilter;
  priority: 'all' | TaskPriority;
  search: string;
  sort: TaskSort;
}
