import type { StaffProfile } from '../types/profile';

export const mockStaffProfile: Omit<StaffProfile, 'role'> = {
  fullName: 'Lan Anh',
  email: 'lananh@r2s.edu.vn',
  organization: 'R2S Academy',
  team: 'Sales & Marketing',
  manager: 'Nguyễn Minh',
  status: 'active',
  initials: 'LA',
};
