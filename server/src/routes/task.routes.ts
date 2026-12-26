import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import {
  validateBody,
  validateObjectId,
  validateQuery,
} from '../middlewares/validate.middleware';
import {
  createTaskSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/task.validator';

export const taskRouter = Router();

taskRouter.get('/stats', taskController.getStats);
taskRouter.get('/', validateQuery(taskQuerySchema), taskController.getTasks);
taskRouter.post('/', validateBody(createTaskSchema), taskController.createTask);
taskRouter.get('/:id', validateObjectId, taskController.getTask);
taskRouter.put(
  '/:id',
  validateObjectId,
  validateBody(updateTaskSchema),
  taskController.updateTask
);
taskRouter.patch('/:id/toggle', validateObjectId, taskController.toggleTask);
taskRouter.delete('/:id', validateObjectId, taskController.deleteTask);
