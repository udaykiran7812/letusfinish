import { apiClient } from '../api/client';
import { ApiResponse, CreateUserRequest, UserResponse } from '../types';

export const userService = {
  createUser: async (data: CreateUserRequest): Promise<ApiResponse<UserResponse>> => {
    const response = await apiClient.post<ApiResponse<UserResponse>>('/api/v1/users', data);
    return response.data;
  },

  getAllUsers: async (): Promise<ApiResponse<UserResponse[]>> => {
    const response = await apiClient.get<ApiResponse<UserResponse[]>>('/api/v1/users');
    return response.data;
  },

  getUserById: async (id: number): Promise<ApiResponse<UserResponse>> => {
    const response = await apiClient.get<ApiResponse<UserResponse>>(`/api/v1/users/${id}`);
    return response.data;
  },
};
