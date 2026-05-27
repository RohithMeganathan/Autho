import type { CreateTaskPayload, Task, UpdateTaskPayload } from '../types';
import { apiClient } from './axiosClient';

export const taskApi = {
  getAll: () => apiClient.get<Task[]>('/tasks'),
  getById: (id: number) => apiClient.get<Task>(`/tasks/${id}`),
  create: (payload: CreateTaskPayload) => apiClient.post<Task>('/tasks', payload),
  update: (id: number, payload: UpdateTaskPayload) =>
    apiClient.put<Task>(`/tasks/${id}`, payload),
  delete: (id: number) => apiClient.delete(`/tasks/${id}`),
};
