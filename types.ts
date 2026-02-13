
export type UserRole = 'STAFF' | 'HR_ADMIN';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
// LeaveType is now treated as string to allow HR to define custom types via settings
export type LeaveType = string;

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  name: string; // Calculated: firstName + lastName
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  position: string;
  dateOfEmployment: string;
  passwordHash: string; // Securely stored in Firestore
  role: UserRole;
  leaveBalance: Record<string, number>;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
}

export interface SystemSettings {
  hrAuthCode: string;
  leaveLimits: Record<string, number>;
  lastUpdated: string;
  updatedBy: string;
}

export interface LeaveRequest {
  id: string;
  staffId: string;
  staffName: string;
  staffDepartment: string;
  type: string;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  hrComment?: string;
  actionBy?: string; 
  actionAt?: string;
}

export interface AuthState {
  user: Staff | null;
  isAuthenticated: boolean;
}
