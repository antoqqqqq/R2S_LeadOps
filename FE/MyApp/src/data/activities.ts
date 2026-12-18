import type { ActivityRecord } from '../types/activity';

const dateOffset = (dayOffset: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

export const mockActivities: ActivityRecord[] = [
  { id: 'a1', title: 'Gọi tư vấn khóa React Frontend', type: 'call', contactName: 'Nguyễn Minh Anh', contactType: 'Lead', leadId: '1', stage: 'hot', campaign: 'Tuyển sinh tháng 10', at: dateOffset(-1, 15), ownerName: 'Lan Anh', ownerRole: 'Nhân viên', note: 'Quan tâm lớp buổi tối. Đã tư vấn học phí và lộ trình React. Khách muốn nhận đề cương trước khi quyết định đăng ký.', durationMin: 8, connected: true, completed: false, nextAction: { at: dateOffset(1, 9), title: 'Gọi xác nhận lịch học buổi tối và giải đáp học phí.', ownerName: 'Lan Anh' } },
  { id: 'a2', title: 'Gửi tài liệu khóa học', type: 'email', contactName: 'Trần Quốc Bảo', contactType: 'Lead', leadId: '2', stage: 'warm', at: dateOffset(-2, 10, 30), ownerName: 'Minh Tuấn', ownerRole: 'Nhân viên', note: 'Gửi chương trình học và lộ trình dự kiến.', completed: false },
  { id: 'a3', title: 'Xác nhận nhu cầu tư vấn', type: 'call', contactName: 'Lê Thu Hà', contactType: 'Lead', leadId: '3', stage: 'new', at: dateOffset(-1, 9), ownerName: 'Lan Anh', ownerRole: 'Nhân viên', note: 'Khách để lại thông tin qua website.', completed: false },
  { id: 'a4', title: 'Gọi xác nhận đơn hàng', type: 'call', contactName: 'Phạm Gia Huy', contactType: 'Customer', at: dateOffset(1, 11, 15), ownerName: 'Minh Tuấn', ownerRole: 'Nhân viên', note: 'Xác nhận thông tin đơn hàng và thời gian giao.', completed: false },
  { id: 'a5', title: 'Nhắn tin chăm sóc', type: 'message', contactName: 'Võ Ngọc Mai', contactType: 'Lead', leadId: '5', stage: 'nurture', at: dateOffset(0, 9, 15), ownerName: 'Lan Anh', ownerRole: 'Nhân viên', note: 'Hỏi thăm sau khi gửi báo giá.', completed: false },
  { id: 'a6', title: 'Gọi tư vấn giải pháp', type: 'call', contactName: 'Đặng Hoàng Nam', contactType: 'Lead', leadId: '6', stage: 'warm', at: dateOffset(0, 10), ownerName: 'Minh Tuấn', ownerRole: 'Nhân viên', note: 'Trao đổi nhu cầu triển khai trong tháng này.', completed: false },
  { id: 'a7', title: 'Họp demo sản phẩm', type: 'meeting', contactName: 'Bùi Thanh Tâm', contactType: 'Lead', leadId: '7', stage: 'hot', at: dateOffset(0, 13, 30), ownerName: 'Lan Anh', ownerRole: 'Nhân viên', note: 'Chuẩn bị demo theo nhu cầu doanh nghiệp.', completed: false },
  { id: 'a8', title: 'Gửi hợp đồng', type: 'email', contactName: 'Hoàng Phúc An', contactType: 'Customer', at: dateOffset(0, 14), ownerName: 'Minh Tuấn', ownerRole: 'Nhân viên', note: 'Gửi bản hợp đồng cập nhật để xác nhận.', completed: false },
  { id: 'a9', title: 'Theo dõi phản hồi báo giá', type: 'call', contactName: 'Ngô Khánh Linh', contactType: 'Lead', leadId: '8', stage: 'new', at: dateOffset(0, 16), ownerName: 'Lan Anh', ownerRole: 'Nhân viên', note: 'Khách đang tham khảo các gói dịch vụ.', completed: false },
  { id: 'a10', title: 'Gọi lại khách hàng', type: 'call', contactName: 'Đỗ Anh Khoa', contactType: 'Lead', stage: 'hot', at: dateOffset(1, 9), ownerName: 'Minh Tuấn', ownerRole: 'Nhân viên', note: 'Gọi lại sau khi khách trao đổi nội bộ.', completed: false },
  { id: 'a11', title: 'Đặt lịch tư vấn', type: 'meeting', contactName: 'Phạm Ngọc Yến', contactType: 'Lead', stage: 'warm', at: dateOffset(2, 10, 30), ownerName: 'Lan Anh', ownerRole: 'Nhân viên', note: 'Sắp xếp lịch phù hợp với khách.', completed: false },
  { id: 'a12', title: 'Kiểm tra tiến độ triển khai', type: 'call', contactName: 'Công ty An Phát', contactType: 'Customer', at: dateOffset(3, 14), ownerName: 'Minh Tuấn', ownerRole: 'Nhân viên', note: 'Cập nhật tiến độ và ghi nhận các vướng mắc.', completed: false },
];
