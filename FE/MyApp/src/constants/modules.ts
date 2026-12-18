import type { ManagementSummary } from '../types/dashboard';

export const ADMIN_MODULES: ManagementSummary[] = [
  { id: 'users', title: 'Thành viên và tài khoản', description: 'Tạo, cập nhật và quản lý trạng thái nhân viên.', glyph: '♙', meta: 'Quản lý qua API' },
  { id: 'organizations', title: 'Tổ chức', description: 'Tạo, cập nhật, kích hoạt và ngừng hoạt động tổ chức.', glyph: '▦', meta: 'Quản lý qua API' },
  { id: 'roles', title: 'Vai trò và quyền', description: 'Quản lý vai trò và quyền truy cập theo mô-đun.', glyph: '♧', meta: 'Vai trò trong snapshot' },
  { id: 'customers', title: 'Khách hàng', description: 'Theo dõi khách hàng đã chuyển đổi từ Lead.', glyph: '♡', meta: 'Lead đã đăng ký trong snapshot' },
  { id: 'pipelines', title: 'Pipeline và trường dữ liệu', description: 'Cấu hình pipeline, stages và trường tùy chỉnh.', glyph: '▥', meta: 'Trạng thái và danh mục trong snapshot' },
  { id: 'workflows', title: 'Workflow và tự động hóa', description: 'Cấu hình trigger, điều kiện và hành động tự động.', glyph: '⌁', meta: 'Ví dụ giao diện · Không tự chạy' },
  { id: 'integrations', title: 'Nguồn dữ liệu và tích hợp', description: 'Cấu hình credential và webhook secret cho các kênh.', glyph: '⇄', meta: 'Quản lý qua API' },
  { id: 'settings', title: 'Cấu hình tổ chức', description: 'Cập nhật quy tắc chấm điểm Lead.', glyph: '⚙', meta: 'Quản lý qua API' },
];

export const ADMIN_PEOPLE_MODULES: ManagementSummary[] = ADMIN_MODULES.filter(
  (item) => item.id === 'users' || item.id === 'roles' || item.id === 'organizations',
);

export const ADMIN_SYSTEM_MODULES: ManagementSummary[] = ADMIN_MODULES.filter(
  (item) => item.id === 'pipelines' || item.id === 'workflows' || item.id === 'integrations' || item.id === 'settings',
);
