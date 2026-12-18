export const DEMO_USER_NAMES: Record<string, string> = {
  '1': 'Lê Quỳnh Trang',
  '2': 'Nguyễn Hoàng Phúc',
  '3': 'Nguyễn Hoàng Nam',
  '4': 'Trần Thu Hà',
  '5': 'Phạm Minh Khoa',
  '6': 'Võ Ngọc Mai',
  '7': 'Đặng Hoàng Long',
  '8': 'Bùi Thanh Tâm',
  '9': 'Ngô Khánh Linh',
  '10': 'Đỗ Nhật Minh',
  '11': 'Vũ Hải Yến',
  '12': 'Lý Thanh Phong',
};

export const DEMO_USER_EMAILS: Record<string, string> = {
  '1': 'quynh.trang@example.com',
  '2': 'hoang.phuc@example.com',
  '3': 'hoang.nam@example.com',
  '4': 'thu.ha@example.com',
  '5': 'minh.khoa@example.com',
  '6': 'ngoc.mai@example.com',
  '7': 'hoang.long@example.com',
  '8': 'thanh.tam@example.com',
  '9': 'khanh.linh@example.com',
  '10': 'nhat.minh@example.com',
  '11': 'hai.yen@example.com',
  '12': 'thanh.phong@example.com',
};

export function getDemoUserName(id: string, fallback: string) {
  return DEMO_USER_NAMES[id] ?? fallback;
}

export function getDemoUserEmail(id: string, fallback: string) {
  return DEMO_USER_EMAILS[id] ?? fallback;
}
