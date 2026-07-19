import { apiClient } from '../api/client';
import { ApiResponse, CreateRoleRequest, RoleResponse } from '../types';

export const roleService = {
  createRole: async (data: CreateRoleRequest): Promise<ApiResponse<RoleResponse>> => {
    const response = await apiClient.post<ApiResponse<RoleResponse>>('/api/v1/roles', data);
    return response.data;
  },

  getAllRoles: async (): Promise<ApiResponse<RoleResponse[]>> => {
    const response = await apiClient.get<ApiResponse<RoleResponse[]>>('/api/v1/roles');
    return response.data;
  },

  getRoleById: async (id: number): Promise<ApiResponse<RoleResponse>> => {
    const response = await apiClient.get<ApiResponse<RoleResponse>>(`/api/v1/roles/${id}`);
    return response.data;
  },
};
