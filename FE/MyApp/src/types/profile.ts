export type StaffProfile = {
  fullName: string;
  email: string;
  role: 'Staff' | 'Manager' | 'Admin';
  organization: string;
  team: string;
  manager: string;
  status: 'active' | 'inactive';
  initials: string;
};
