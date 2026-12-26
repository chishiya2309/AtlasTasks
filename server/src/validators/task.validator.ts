import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/task.model';

const isoDateSchema = z
  .string({ required_error: 'Hạn hoàn thành là bắt buộc' })
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Định dạng ngày hết hạn không hợp lệ',
  })
  .transform((val) => new Date(val));

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: 'Tên công việc là bắt buộc' })
    .trim()
    .min(1, 'Tên công việc không được để trống')
    .max(150, 'Tên công việc tối đa 150 ký tự'),
  description: z
    .string()
    .trim()
    .max(2000, 'Mô tả tối đa 2000 ký tự')
    .optional()
    .default(''),
  deadline: isoDateSchema,
  priority: z.enum(TASK_PRIORITIES, {
    errorMap: () => ({ message: 'Mức độ ưu tiên phải là Low, Medium hoặc High' }),
  }).default('Medium'),
  status: z.enum(TASK_STATUSES).optional(),
  isCompleted: z.boolean().optional(),
});

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Tên công việc không được để trống')
      .max(150, 'Tên công việc tối đa 150 ký tự')
      .optional(),
    description: z
      .string()
      .trim()
      .max(2000, 'Mô tả tối đa 2000 ký tự')
      .optional(),
    deadline: isoDateSchema.optional(),
    priority: z
      .enum(TASK_PRIORITIES, {
        errorMap: () => ({ message: 'Mức độ ưu tiên phải là Low, Medium hoặc High' }),
      })
      .optional(),
    status: z.enum(TASK_STATUSES).optional(),
    isCompleted: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Cần cung cấp ít nhất một trường để cập nhật',
  });

export const taskQuerySchema = z.object({
  filter: z.enum(['all', 'completed', 'incomplete', 'high', 'overdue']).default('all'),
  priority: z.enum(['all', ...TASK_PRIORITIES]).default('all'),
  search: z.string().trim().max(100).optional().default(''),
  sort: z
    .enum(['deadline_asc', 'deadline_desc', 'created_desc', 'priority_desc'])
    .default('deadline_asc'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
