import type { Lead, Stage } from '../types/lead';

type LeadFixture = {
  name: string;
  company?: string;
  phone: string;
  email?: string;
  source: string;
  stage: Stage;
  score: number;
  ownerName: string;
  createdDaysAgo: number;
  lastActivityDaysAgo?: number;
  nextActionDays?: number;
  task?: string;
  tags?: string[];
  currentLevel: string;
  careerGoal: string;
  painPoint: string;
  preferredChannel: string;
};

const dateOffset = (days: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const fixtures: LeadFixture[] = [
  { name: 'Nguyễn Minh Anh', company: 'Công ty TNHH Sao Mai', phone: '090 000 0001', email: 'minh.anh@example.com', source: 'Website', stage: 'hot', score: 85, ownerName: 'Nguyễn Hoàng Nam', createdDaysAgo: 12, lastActivityDaysAgo: 0, nextActionDays: -1, task: 'Gọi tư vấn lộ trình', tags: ['Tư vấn khóa học'], currentLevel: 'Mới bắt đầu', careerGoal: 'Chuyển sang lập trình backend', painPoint: 'Cần sắp xếp thời gian vừa học vừa làm', preferredChannel: 'PHONE' },
  { name: 'Trần Quốc Bảo', company: 'Bảo Minh Logistics', phone: '091 000 0002', email: 'quoc.bao@example.com', source: 'Facebook', stage: 'warm', score: 72, ownerName: 'Trần Thu Hà', createdDaysAgo: 8, lastActivityDaysAgo: 0, nextActionDays: 1, task: 'Gửi thông tin khóa học', tags: ['Đã liên hệ'], currentLevel: 'Đã biết HTML, CSS', careerGoal: 'Làm frontend developer', painPoint: 'Muốn có dự án thực hành', preferredChannel: 'MESSENGER' },
  { name: 'Lê Thu Hà', phone: '098 000 0003', email: 'thu.ha@example.com', source: 'Giới thiệu', stage: 'new', score: 48, ownerName: 'Phạm Minh Khoa', createdDaysAgo: 2, lastActivityDaysAgo: 1, nextActionDays: 0, task: 'Xác nhận nhu cầu học', currentLevel: 'Sinh viên năm cuối', careerGoal: 'Tìm việc Business Analyst', painPoint: 'Chưa có kinh nghiệm dự án', preferredChannel: 'ZALO' },
  { name: 'Phạm Gia Huy', company: 'Huy Phát Design', phone: '093 000 0004', source: 'Zalo', stage: 'hot', score: 91, ownerName: 'Võ Ngọc Mai', createdDaysAgo: 20, lastActivityDaysAgo: 2, nextActionDays: -1, task: 'Gọi xác nhận lịch tư vấn', tags: ['Ưu tiên', 'Đã hỏi học phí'], currentLevel: 'Đã học Java cơ bản', careerGoal: 'Ứng tuyển Java Backend', painPoint: 'Cần củng cố Spring Boot và SQL', preferredChannel: 'ZALO' },
  { name: 'Võ Ngọc Mai', company: 'Mai Ngọc Studio', phone: '097 000 0005', email: 'ngoc.mai@example.com', source: 'Landing Page', stage: 'nurture', score: 63, ownerName: 'Đặng Hoàng Long', createdDaysAgo: 6, lastActivityDaysAgo: 1, nextActionDays: 2, task: 'Gửi nội dung học thử', currentLevel: 'Đã học thiết kế đồ họa', careerGoal: 'Chuyển sang UI/UX', painPoint: 'Đang tìm hiểu các lựa chọn học', preferredChannel: 'EMAIL' },
  { name: 'Đặng Hoàng Nam', phone: '090 000 0006', email: 'hoang.nam@example.com', source: 'Sự kiện', stage: 'warm', score: 77, ownerName: 'Bùi Thanh Tâm', createdDaysAgo: 4, lastActivityDaysAgo: 0, nextActionDays: 0, task: 'Đặt lịch trao đổi', tags: ['Đã tham dự workshop'], currentLevel: 'Đã làm QA 2 năm', careerGoal: 'Học automation testing', painPoint: 'Cần lộ trình học phù hợp người đi làm', preferredChannel: 'PHONE' },
  { name: 'Bùi Thanh Tâm', company: 'Tâm An Education', phone: '096 000 0007', email: 'thanh.tam@example.com', source: 'Giới thiệu', stage: 'hot', score: 88, ownerName: 'Nguyễn Hoàng Nam', createdDaysAgo: 15, lastActivityDaysAgo: 3, nextActionDays: -2, task: 'Gọi lại trao đổi học phí', tags: ['Ưu tiên'], currentLevel: 'Chưa có nền tảng', careerGoal: 'Học lập trình từ đầu', painPoint: 'Cần được tư vấn chọn ngành', preferredChannel: 'PHONE' },
  { name: 'Ngô Khánh Linh', phone: '094 000 0008', email: 'khanh.linh@example.com', source: 'Instagram', stage: 'new', score: 39, ownerName: 'Trần Thu Hà', createdDaysAgo: 1, lastActivityDaysAgo: 0, nextActionDays: 3, task: 'Tìm hiểu nhu cầu', currentLevel: 'Sinh viên năm 2', careerGoal: 'Học phát triển ứng dụng di động', painPoint: 'Chưa chọn được công nghệ phù hợp', preferredChannel: 'MESSENGER' },
  { name: 'Đỗ Nhật Minh', company: 'Công ty Cổ phần An Phúc', phone: '088 000 0009', email: 'nhat.minh@example.com', source: 'Google Form', stage: 'sale', score: 94, ownerName: 'Phạm Minh Khoa', createdDaysAgo: 28, lastActivityDaysAgo: 0, nextActionDays: 1, task: 'Xác nhận hồ sơ đăng ký', tags: ['Đang chốt'], currentLevel: 'Đã có kinh nghiệm Java', careerGoal: 'Nâng cao kỹ năng Spring', painPoint: 'Muốn học theo dự án thực tế', preferredChannel: 'EMAIL' },
  { name: 'Phan Thảo Vy', phone: '086 000 0010', source: 'Facebook', stage: 'lost', score: 22, ownerName: 'Võ Ngọc Mai', createdDaysAgo: 35, lastActivityDaysAgo: 14, tags: ['Tạm hoãn'], currentLevel: 'Mới tìm hiểu', careerGoal: 'Tìm hiểu ngành IT', painPoint: 'Chưa sẵn sàng về thời gian', preferredChannel: 'MESSENGER' },
  { name: 'Hoàng Đức Anh', company: 'Đức Anh Media', phone: '089 000 0011', email: 'duc.anh@example.com', source: 'Website', stage: 'won', score: 98, ownerName: 'Đặng Hoàng Long', createdDaysAgo: 45, lastActivityDaysAgo: 1, nextActionDays: 5, task: 'Hướng dẫn bắt đầu khóa học', tags: ['Đã đăng ký'], currentLevel: 'Đã học Python cơ bản', careerGoal: 'Trở thành Data Analyst', painPoint: 'Cần bổ sung kỹ năng phân tích dữ liệu', preferredChannel: 'EMAIL' },
  { name: 'Vũ Hải Yến', phone: '092 000 0012', email: 'hai.yen@example.com', source: 'Landing Page', stage: 'nurture', score: 58, ownerName: 'Bùi Thanh Tâm', createdDaysAgo: 11, lastActivityDaysAgo: 4, nextActionDays: 2, task: 'Gửi lịch khai giảng', currentLevel: 'Nhân viên văn phòng', careerGoal: 'Chuyển nghề sang BA', painPoint: 'Cần học ngoài giờ hành chính', preferredChannel: 'ZALO' },
  { name: 'Đinh Tuấn Kiệt', company: 'Kiệt Nam Trading', phone: '083 000 0013', email: 'tuan.kiet@example.com', source: 'Zalo', stage: 'hot', score: 82, ownerName: 'Nguyễn Hoàng Nam', createdDaysAgo: 9, lastActivityDaysAgo: 0, nextActionDays: 1, task: 'Tư vấn chương trình Java', tags: ['Quan tâm khóa Java'], currentLevel: 'Biết lập trình căn bản', careerGoal: 'Ứng tuyển Backend Developer', painPoint: 'Thiếu kinh nghiệm xây dựng API', preferredChannel: 'ZALO' },
  { name: 'Nguyễn Phương Thảo', phone: '085 000 0014', email: 'phuong.thao@example.com', source: 'Giới thiệu', stage: 'warm', score: 69, ownerName: 'Trần Thu Hà', createdDaysAgo: 7, lastActivityDaysAgo: 1, nextActionDays: 1, task: 'Gửi đề cương khóa học', currentLevel: 'Đã học React cơ bản', careerGoal: 'Làm frontend developer', painPoint: 'Muốn được review portfolio', preferredChannel: 'EMAIL' },
  { name: 'Lý Thanh Phong', company: 'Phong Minh Solutions', phone: '087 000 0015', source: 'Google Form', stage: 'sale', score: 90, ownerName: 'Phạm Minh Khoa', createdDaysAgo: 18, lastActivityDaysAgo: 0, nextActionDays: 0, task: 'Theo dõi xác nhận nhập học', tags: ['Cần xác nhận'], currentLevel: 'Lập trình viên mới đi làm', careerGoal: 'Nâng cao kỹ năng backend', painPoint: 'Muốn học kiến trúc ứng dụng', preferredChannel: 'PHONE' },
  { name: 'Mai Hoài An', phone: '081 000 0016', email: 'hoai.an@example.com', source: 'Instagram', stage: 'new', score: 43, ownerName: 'Võ Ngọc Mai', createdDaysAgo: 2, lastActivityDaysAgo: 1, nextActionDays: 2, task: 'Gọi tư vấn khóa Flutter', currentLevel: 'Sinh viên năm 3', careerGoal: 'Phát triển ứng dụng mobile', painPoint: 'Chưa có sản phẩm cá nhân', preferredChannel: 'MESSENGER' },
  { name: 'Tạ Minh Quân', company: 'Công ty TNHH Đông Dương', phone: '082 000 0017', email: 'minh.quan@example.com', source: 'Website', stage: 'hot', score: 86, ownerName: 'Đặng Hoàng Long', createdDaysAgo: 13, lastActivityDaysAgo: 0, nextActionDays: -1, task: 'Gọi lại theo yêu cầu', tags: ['Cần liên hệ sớm'], currentLevel: 'Đã học SQL', careerGoal: 'Bổ sung kỹ năng phân tích nghiệp vụ', painPoint: 'Cần thực hành viết tài liệu BA', preferredChannel: 'PHONE' },
  { name: 'Trịnh Ngọc Bích', phone: '084 000 0018', email: 'ngoc.bich@example.com', source: 'Facebook', stage: 'nurture', score: 54, ownerName: 'Bùi Thanh Tâm', createdDaysAgo: 16, lastActivityDaysAgo: 6, nextActionDays: 4, task: 'Nhắn tin hỏi thời điểm phù hợp', currentLevel: 'Mới bắt đầu', careerGoal: 'Học phân tích dữ liệu', painPoint: 'Đang cân đối ngân sách học tập', preferredChannel: 'MESSENGER' },
  { name: 'Cao Quốc Thịnh', company: 'Thịnh Phát Tech', phone: '086 000 0019', source: 'Sự kiện', stage: 'won', score: 96, ownerName: 'Nguyễn Hoàng Nam', createdDaysAgo: 60, lastActivityDaysAgo: 2, nextActionDays: 7, task: 'Theo dõi tiến độ học', tags: ['Đã đăng ký', 'Java'], currentLevel: 'Lập trình viên Java', careerGoal: 'Lên vị trí Senior Developer', painPoint: 'Muốn học kiến trúc microservices', preferredChannel: 'EMAIL' },
  { name: 'Dương Khánh Ngân', phone: '089 000 0020', email: 'khanh.ngan@example.com', source: 'Google Form', stage: 'warm', score: 66, ownerName: 'Trần Thu Hà', createdDaysAgo: 5, lastActivityDaysAgo: 0, nextActionDays: 2, task: 'Tư vấn lớp học cuối tuần', currentLevel: 'Đã có kiến thức HTML', careerGoal: 'Học frontend bài bản', painPoint: 'Lịch làm việc thay đổi theo ca', preferredChannel: 'ZALO' },
  { name: 'Lâm Gia Bảo', company: 'Gia Bảo Retail', phone: '091 000 0021', email: 'gia.bao@example.com', source: 'Landing Page', stage: 'lost', score: 18, ownerName: 'Phạm Minh Khoa', createdDaysAgo: 50, lastActivityDaysAgo: 20, currentLevel: 'Chưa có nền tảng', careerGoal: 'Tìm hiểu lập trình', painPoint: 'Đã chọn chương trình đào tạo khác', preferredChannel: 'OTHER' },
  { name: 'Hồ Mỹ Duyên', phone: '093 000 0022', source: 'Zalo', stage: 'new', score: 46, ownerName: 'Võ Ngọc Mai', createdDaysAgo: 3, lastActivityDaysAgo: 1, nextActionDays: 1, task: 'Xác nhận mục tiêu nghề nghiệp', currentLevel: 'Nhân viên chăm sóc khách hàng', careerGoal: 'Chuyển sang kiểm thử phần mềm', painPoint: 'Cần bắt đầu từ kiến thức cơ bản', preferredChannel: 'ZALO' },
  { name: 'Chu Anh Tuấn', company: 'Anh Tuấn Consulting', phone: '095 000 0023', email: 'anh.tuan@example.com', source: 'Giới thiệu', stage: 'sale', score: 89, ownerName: 'Đặng Hoàng Long', createdDaysAgo: 22, lastActivityDaysAgo: 0, nextActionDays: 1, task: 'Gửi hướng dẫn đăng ký', tags: ['Quan tâm Business Analyst'], currentLevel: 'Có kinh nghiệm vận hành', careerGoal: 'Chuyển sang Business Analyst', painPoint: 'Cần bổ sung kỹ năng phân tích yêu cầu', preferredChannel: 'EMAIL' },
  { name: 'Đào Thị Thanh Trúc', phone: '097 000 0024', email: 'thanh.truc@example.com', source: 'Facebook', stage: 'hot', score: 80, ownerName: 'Bùi Thanh Tâm', createdDaysAgo: 10, lastActivityDaysAgo: 0, nextActionDays: 0, task: 'Gọi tư vấn lịch học', tags: ['Đang cân nhắc'], currentLevel: 'Sinh viên mới tốt nghiệp', careerGoal: 'Tìm công việc lập trình đầu tiên', painPoint: 'Cần hỗ trợ chuẩn bị phỏng vấn', preferredChannel: 'PHONE' },
  { name: 'Bạch Hoàng Long', company: 'Long An Digital', phone: '098 000 0025', email: 'hoang.long@example.com', source: 'Website', stage: 'nurture', score: 61, ownerName: 'Nguyễn Hoàng Nam', createdDaysAgo: 19, lastActivityDaysAgo: 5, nextActionDays: 3, task: 'Gửi tài liệu tham khảo', currentLevel: 'Đã làm thiết kế web', careerGoal: 'Học thêm lập trình frontend', painPoint: 'Muốn có lộ trình học theo từng giai đoạn', preferredChannel: 'EMAIL' },
];

export const mockLeads: Lead[] = fixtures.map((fixture, index) => {
  const {
    createdDaysAgo,
    lastActivityDaysAgo,
    nextActionDays,
    task,
    ...lead
  } = fixture;
  const nextActionAt = nextActionDays === undefined ? undefined : dateOffset(nextActionDays, 15, 30);

  return {
    ...lead,
    id: String(index + 1),
    createdAt: dateOffset(-createdDaysAgo, 9 + (index % 8)),
    lastActivityAt: lastActivityDaysAgo === undefined
      ? undefined
      : dateOffset(-lastActivityDaysAgo, 10 + (index % 7), (index * 7) % 60),
    nextActionAt,
    nextTask: task && nextActionAt
      ? { title: task, dueAt: nextActionAt, overdue: nextActionAt.getTime() < Date.now() }
      : undefined,
  };
});
