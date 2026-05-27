import type { User } from '../types';
import { apiClient } from './axiosClient';

export const userApi = {
  getMe: () => apiClient.get<User>('/users/me'),
  getAll: () => apiClient.get<User[]>('/users'),
};
