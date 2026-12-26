import mongoose, { Document, Schema } from 'mongoose';

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_STATUSES = ['todo', 'in_progress', 'completed'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface ITask {
  title: string;
  description: string;
  deadline: Date;
  priority: TaskPriority;
  isCompleted: boolean;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITaskDocument extends ITask, Document {
  id: string;
}

const taskSchema = new Schema<ITaskDocument>(
  {
    title: {
      type: String,
      required: [true, 'Tên công việc là bắt buộc'],
      trim: true,
      minlength: [1, 'Tên công việc không được để trống'],
      maxlength: [150, 'Tên công việc tối đa 150 ký tự'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Mô tả tối đa 2000 ký tự'],
    },
    deadline: {
      type: Date,
      required: [true, 'Hạn hoàn thành là bắt buộc'],
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: 'Medium',
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
      required: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'todo',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        const obj = ret as unknown as Record<string, unknown>;
        obj.id = String(obj._id);
        delete obj._id;
        return obj;
      },
    },
  }
);

taskSchema.index({ isCompleted: 1, deadline: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ createdAt: -1 });

export const TaskModel = mongoose.model<ITaskDocument>('Task', taskSchema);
