import { FilterQuery } from 'mongoose';
import { ITaskDocument, TaskModel, TaskPriority, TaskStatus } from '../models/task.model';
import {
  CreateTaskInput,
  TaskQueryInput,
  UpdateTaskInput,
} from '../validators/task.validator';
import { AppError } from '../middlewares/error.middleware';

export interface TaskStats {
  total: number;
  completed: number;
  incomplete: number;
  overdue: number;
  inProgress: number;
  dueSoon: number;
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function resolveStatusSync(
  input: { status?: TaskStatus; isCompleted?: boolean },
  current?: { status: TaskStatus; isCompleted: boolean }
): { status: TaskStatus; isCompleted: boolean } {
  const prevStatus = current?.status ?? 'todo';
  const prevCompleted = current?.isCompleted ?? false;

  if (input.status !== undefined) {
    return {
      status: input.status,
      isCompleted: input.status === 'completed',
    };
  }

  if (input.isCompleted !== undefined) {
    if (input.isCompleted) {
      return { status: 'completed', isCompleted: true };
    }
    return {
      status: prevStatus === 'completed' ? 'todo' : prevStatus,
      isCompleted: false,
    };
  }

  return { status: prevStatus, isCompleted: prevCompleted };
}

export async function listTasks(query: TaskQueryInput): Promise<ITaskDocument[]> {
  const mongoFilter: FilterQuery<ITaskDocument> = {};
  const now = new Date();

  switch (query.filter) {
    case 'completed':
      mongoFilter.isCompleted = true;
      break;
    case 'incomplete':
      mongoFilter.isCompleted = false;
      break;
    case 'high':
      mongoFilter.priority = 'High';
      break;
    case 'overdue':
      mongoFilter.isCompleted = false;
      mongoFilter.deadline = { $lt: now };
      break;
    default:
      break;
  }

  if (query.priority !== 'all') {
    mongoFilter.priority = query.priority;
  }

  if (query.search) {
    const safePattern = new RegExp(escapeRegex(query.search), 'i');
    mongoFilter.$or = [{ title: safePattern }, { description: safePattern }];
  }

  let sortOption: Record<string, 1 | -1> = { deadline: 1, createdAt: -1 };
  if (query.sort === 'deadline_desc') {
    sortOption = { deadline: -1, createdAt: -1 };
  } else if (query.sort === 'created_desc') {
    sortOption = { createdAt: -1 };
  }

  const tasks = await TaskModel.find(mongoFilter).sort(sortOption);

  if (query.sort === 'priority_desc') {
    return tasks.sort((a, b) => {
      const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      if (diff !== 0) return diff;
      return a.deadline.getTime() - b.deadline.getTime();
    });
  }

  return tasks;
}

export async function getTaskStats(): Promise<TaskStats> {
  const now = new Date();
  const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [result] = await TaskModel.aggregate<TaskStats>([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$isCompleted', true] }, 1, 0] },
        },
        incomplete: {
          $sum: { $cond: [{ $eq: ['$isCompleted', false] }, 1, 0] },
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$isCompleted', false] },
                  { $lt: ['$deadline', now] },
                ],
              },
              1,
              0,
            ],
          },
        },
        inProgress: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$isCompleted', false] },
                  { $eq: ['$status', 'in_progress'] },
                ],
              },
              1,
              0,
            ],
          },
        },
        dueSoon: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$isCompleted', false] },
                  { $gte: ['$deadline', now] },
                  { $lte: ['$deadline', next24Hours] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    { $project: { _id: 0 } },
  ]);

  return (
    result ?? {
      total: 0,
      completed: 0,
      incomplete: 0,
      overdue: 0,
      inProgress: 0,
      dueSoon: 0,
    }
  );
}

export async function getTaskById(id: string): Promise<ITaskDocument> {
  const task = await TaskModel.findById(id);
  if (!task) {
    throw new AppError(404, 'Không tìm thấy công việc');
  }
  return task;
}

export async function createTask(input: CreateTaskInput): Promise<ITaskDocument> {
  const synced = resolveStatusSync({
    status: input.status,
    isCompleted: input.isCompleted,
  });

  return TaskModel.create({
    title: input.title,
    description: input.description,
    deadline: input.deadline,
    priority: input.priority,
    status: synced.status,
    isCompleted: synced.isCompleted,
  });
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput
): Promise<ITaskDocument> {
  const existing = await TaskModel.findById(id);
  if (!existing) {
    throw new AppError(404, 'Không tìm thấy công việc');
  }

  const synced = resolveStatusSync(
    { status: input.status, isCompleted: input.isCompleted },
    { status: existing.status, isCompleted: existing.isCompleted }
  );

  if (input.title !== undefined) existing.title = input.title;
  if (input.description !== undefined) existing.description = input.description;
  if (input.deadline !== undefined) existing.deadline = input.deadline;
  if (input.priority !== undefined) existing.priority = input.priority;
  existing.status = synced.status;
  existing.isCompleted = synced.isCompleted;

  return existing.save();
}

export async function toggleTaskCompletion(id: string): Promise<ITaskDocument> {
  const existing = await TaskModel.findById(id);
  if (!existing) {
    throw new AppError(404, 'Không tìm thấy công việc');
  }

  const nextCompleted = !existing.isCompleted;
  const synced = resolveStatusSync(
    { isCompleted: nextCompleted },
    { status: existing.status, isCompleted: existing.isCompleted }
  );

  existing.isCompleted = synced.isCompleted;
  existing.status = synced.status;

  return existing.save();
}

export async function deleteTask(id: string): Promise<void> {
  const deleted = await TaskModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError(404, 'Không tìm thấy công việc để xóa');
  }
}
