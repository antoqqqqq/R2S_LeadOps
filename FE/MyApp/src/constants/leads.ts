import type { LeadSort, Stage } from '../types/lead';

export const LEAD_PAGE_SIZE = 5;

export const LEAD_SORT_LABELS: Record<LeadSort, string> = {
  score: 'Điểm giảm dần',
  createdAt: 'Ngày tạo mới nhất',
  lastActivityAt: 'Hoạt động gần nhất',
};

export const LEAD_STAGE_OPTIONS: { value: Stage | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'new', label: 'NEW' },
  { value: 'warm', label: 'WARM' },
  { value: 'hot', label: 'HOT' },
];
