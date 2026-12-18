export const ROLE_ACCESS_EXAMPLES: Record<string, string[]> = {
  ADMIN: ['Toàn bộ mô-đun', 'Quản lý thành viên', 'Cấu hình tổ chức'],
  MANAGER: ['Leads trong phạm vi nhóm', 'Hoạt động nhóm', 'Báo cáo nhóm'],
  STAFF: ['Leads được phân công', 'Lịch chăm sóc', 'Hồ sơ cá nhân'],
};

export const WORKFLOW_EXAMPLES = [
  {
    id: 'assign-new-lead',
    title: 'Gán Lead mới cho nhân viên',
    trigger: 'Khi Lead mới được tạo',
    detail: 'Phân công theo vòng luân phiên · 128 lần chạy',
    status: 'Đang bật',
    active: true,
  },
  {
    id: 'hot-lead-reminder',
    title: 'Nhắc chăm sóc Lead HOT',
    trigger: 'Lead chuyển sang HOT',
    detail: 'Tạo nhắc việc trong ngày · 42 lần chạy',
    status: 'Đang bật',
    active: true,
  },
  {
    id: 'overdue-lead-notification',
    title: 'Thông báo Lead quá hạn',
    trigger: 'Đến hạn công việc chăm sóc',
    detail: 'Gửi thông báo cho người phụ trách · 17 lần chạy',
    status: 'Tạm dừng',
    active: false,
  },
];

export const INTEGRATION_EXAMPLES = [
  {
    title: 'Facebook Lead Ads',
    detail: 'Nhận Lead từ biểu mẫu quảng cáo',
    status: 'Chưa kết nối',
  },
  {
    title: 'Website / Landing Page',
    detail: 'Đồng bộ Lead từ biểu mẫu đăng ký',
    status: 'Chưa kết nối',
  },
  {
    title: 'Zalo OA',
    detail: 'Kênh tư vấn và cập nhật trạng thái',
    status: 'Chưa kết nối',
  },
];

export const LEAD_SCORING_EXAMPLES = [
  { title: 'Mức độ phù hợp', detail: 'Tối đa 40 điểm' },
  { title: 'Mức độ tương tác', detail: 'Tối đa 30 điểm' },
  { title: 'Ý định đăng ký', detail: 'Tối đa 30 điểm' },
];
