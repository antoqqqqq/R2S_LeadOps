import type { StaffProfile } from '../types/profile';
import { getCurrentUser } from './authService';

export type { StaffProfile } from '../types/profile';

export async function getCurrentStaffProfile(): Promise<StaffProfile> {
  const user = await getCurrentUser();
  const role = user.role === 'ADMIN' ? 'Admin' : user.role === 'MANAGER' ? 'Manager' : 'Staff';
  const initials = user.fullName.trim().split(/\s+/).slice(-2).map((part) => part[0] ?? '').join('').toUpperCase();
  return {
    fullName: user.fullName,
    email: user.email,
    role,
    organization: user.organizationName ?? 'Chưa gán tổ chức',
    team: '',
    manager: '',
    status: user.status === 'ACTIVE' ? 'active' : 'inactive',
    initials,
  };
}
