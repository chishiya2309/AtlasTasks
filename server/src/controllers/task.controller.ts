import { NextFunction, Request, Response } from 'express';
import { getParamId } from '../middlewares/validate.middleware';
import * as taskService from '../services/task.service';
import { TaskQueryInput } from '../validators/task.validator';

export async function getTasks(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = res.locals.validatedQuery as TaskQueryInput;
    const tasks = await taskService.listTasks(query);
    res.json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
}

export async function getStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await taskService.getTaskStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
}

export async function getTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const task = await taskService.getTaskById(getParamId(req));
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function createTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const task = await taskService.createTask(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const task = await taskService.updateTask(getParamId(req), req.body);
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function toggleTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const task = await taskService.toggleTaskCompletion(getParamId(req));
    res.json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await taskService.deleteTask(getParamId(req));
    res.json({ success: true, message: 'Đã xóa công việc thành công' });
  } catch (error) {
    next(error);
  }
}
