import { apiClient } from './axiosClient';

export type LoginResponse = {
  accessToken: string;
  idToken?: string;
  tokenType: string;
  expiresIn: number;
};

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<LoginResponse>('/auth/login', { email, password }),
};
