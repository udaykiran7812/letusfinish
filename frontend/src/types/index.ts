export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type TicketStatus = 'CREATED' | 'ASSIGNED' | 'ACCEPTED' | 'IN_PROGRESS' | 'PENDING_USER' | 'RESOLVED' | 'CLOSED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  email: string;
  role: string;
}

export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string | null;
  email: string;
  phone: string | null;
  role: string;
  active: boolean;
}

export interface CreateUserRequest {
  firstName: string;
  lastName?: string;
  email: string;
  password?: string;
  phone?: string;
  roleId: number;
}

export interface StaffResponse {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  departmentId: number;
  departmentName: string;
}

export interface CreateStaffRequest {
  name: string;
  email: string;
  phone?: string;
  departmentId: number;
}

export interface DepartmentResponse {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
}

export interface CreateDepartmentRequest {
  name: string;
  description?: string;
}

export interface IssueCategoryResponse {
  id: number;
  name: string;
  description: string | null;
}

export interface CreateIssueCategoryRequest {
  name: string;
  description?: string;
}

export interface RoleResponse {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
}

export interface TicketResponse {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  userName: string;
  departmentName: string;
  issueCategoryName: string;
  assignedStaffName: string | null;
  assetName: string | null;
  assetTag: string | null;
  slaResponseDeadline: string | null;
  slaResolutionDeadline: string | null;
  respondedAt: string | null;
  resolvedAt: string | null;
  slaBreached: boolean;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: string;
  userId: number;
  departmentId: number;
  issueCategoryId: number;
  assignedStaffId?: number | null;
  assetId?: number | null;
}

export interface UpdateTicketStatusRequest {
  status: TicketStatus;
}

export interface UpdateTicketPriorityRequest {
  priority: TicketPriority;
}

export interface AssignStaffRequest {
  staffId: number;
}

export interface TicketHistoryResponse {
  id: number;
  ticketId: number;
  action: string;
  createdAt: string;
}
