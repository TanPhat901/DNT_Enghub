import apiClient from '@/src/core/api/apiClient';
import { User } from '@/src/features/auth/store';

export interface ApiResponse<T> {
  code: number;
  message: string | null;
  result: T;
}

export interface AuthResponse {
  token: string;
  authenticated: boolean;
}

export const login = async (email: string, password: string): Promise<string> => {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/auth/token', {
    email,
    password,
  });
  return response.data.result.token;
};

export const register = async (email: string, password: string, fullName: string) => {
  const response = await apiClient.post<ApiResponse<any>>('/users', {
    email,
    password,
    fullName,
  });
  return response.data.result;
};

export const getMyInfo = async (): Promise<User> => {
  const response = await apiClient.get<ApiResponse<User>>('/users/myInfo');
  return response.data.result;
};

export const logout = async (token: string) => {
  // Thực tế có thể cần truyền token hoặc tự động qua interceptor
  await apiClient.post('/auth/logout', { token });
};

export const updateProfile = async (
  userId: number,
  data: { fullName?: string; phone?: string; avatarUrl?: string; password?: string }
): Promise<User> => {
  const response = await apiClient.put<ApiResponse<User>>(`/users/${userId}`, data);
  return response.data.result;
};

export const getAttemptHistory = async (page: number = 0, size: number = 20) => {
  const response = await apiClient.get<ApiResponse<any>>(`/attempts`, {
    params: {
      status: 'SUBMITTED',
      page,
      size,
    },
  });
  return response.data.result;
};
