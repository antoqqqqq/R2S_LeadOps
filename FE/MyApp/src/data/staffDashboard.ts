import type { Stage } from '../types/lead';

const at = (dayOffset: number, hour: number, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

export const mockStaffDashboard = {
  user: { fullName: 'Lan Anh' },
  metrics: { total: 25, new: 6, hot: 5, won: 8, lost: 2, overdue: 3 },
  stageCounts: { new: 6, nurture: 2, warm: 1, hot: 5, sale: 1, won: 8, lost: 2 } satisfies Partial<Record<Stage, number>>,
  sources: [
    { source: 'Website', count: 10 },
    { source: 'Facebook', count: 8 },
    { source: 'Giới thiệu', count: 5 },
    { source: 'Zalo', count: 2 },
  ],
  priorityLeads: [
    {
      id: '1',
      fullName: 'Nguyễn Minh Anh',
      phone: '090 123 4567',
      stage: 'hot' as const,
      score: 85,
      source: 'Website',
      ownerName: 'Lan Anh',
      lastActivityAt: at(0, 10, 30),
      nextTask: { title: 'Gọi tư vấn', dueAt: at(-1, 15, 0) },
    },
  ],
};
