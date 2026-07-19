import { apiClient } from '../api/client';
import { ApiResponse } from '../types';

export interface DashboardStatsResponse {
  totalUsers: number;
  totalDepartments: number;
  totalTickets: number;
  pendingTickets: number;
  completedTickets: number;
  slaBreaches: number;
  averageResolutionTimeHours: number;
  ticketsByStatus: Record<string, number>;
  ticketsByPriority: Record<string, number>;
  ticketsByDepartment: Record<string, number>;
  staffWorkload: Record<string, number>;
  departmentSlaBreachRates: Record<string, number>;
}

export const reportService = {
  getDashboardStats: async (): Promise<ApiResponse<DashboardStatsResponse>> => {
    const response = await apiClient.get<ApiResponse<DashboardStatsResponse>>('/api/v1/reports/dashboard');
    return response.data;
  },
};
