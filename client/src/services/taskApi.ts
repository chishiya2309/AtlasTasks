import axios, { AxiosError } from 'axios';
import {
  CreateTaskPayload,
  Task,
  TaskQueryParams,
  TaskStats,
  UpdateTaskPayload,
} from '../types/task';

const baseURL = import.meta.env.VITE_API_URL?.trim() || '/api';

export const apiClient = axios.create({
  baseURL,
  timeout: 35_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>;
    if (axiosError.code === 'ERR_CANCELED') return '';
    if (axiosError.code === 'ECONNABORTED') {
      return 'Máy chủ phản hồi chậm (có thể đang khởi động lại). Vui lòng thử lại.';
    }
    if (!axiosError.response) {
      return 'Không thể kết nối tới máy chủ. Kiểm tra lại mạng hoặc cấu hình API.';
    }
    return axiosError.response.data?.message || 'Có lỗi xảy ra khi xử lý yêu cầu.';
  }
  return 'Đã xảy ra lỗi không xác định.';
}

export async function fetchTasks(
  params: TaskQueryParams,
  signal?: AbortSignal
): Promise<Task[]> {
  const res = await apiClient.get<ApiResponse<Task[]>>('/tasks', {
    params,
    signal,
  });
  return res.data.data;
}

export async function fetchTaskStats(signal?: AbortSignal): Promise<TaskStats> {
  const res = await apiClient.get<ApiResponse<TaskStats>>('/tasks/stats', {
    signal,
  });
  return res.data.data;
}

export async function createTaskApi(payload: CreateTaskPayload): Promise<Task> {
  const res = await apiClient.post<ApiResponse<Task>>('/tasks', payload);
  return res.data.data;
}

export async function updateTaskApi(
  id: string,
  payload: UpdateTaskPayload
): Promise<Task> {
  const res = await apiClient.put<ApiResponse<Task>>(`/tasks/${id}`, payload);
  return res.data.data;
}

export async function toggleTaskApi(id: string): Promise<Task> {
  const res = await apiClient.patch<ApiResponse<Task>>(`/tasks/${id}/toggle`);
  return res.data.data;
}

export async function deleteTaskApi(id: string): Promise<void> {
  await apiClient.delete(`/tasks/${id}`);
}
