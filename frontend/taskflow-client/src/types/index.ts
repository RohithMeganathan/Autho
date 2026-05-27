export interface User {
  id: number;
  auth0UserId: string;
  email: string;
  name: string;
  role: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  createdDate: string;
  userId: number;
  userName?: string;
  userEmail?: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  status: string;
}

export interface UpdateTaskPayload extends CreateTaskPayload {}

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
