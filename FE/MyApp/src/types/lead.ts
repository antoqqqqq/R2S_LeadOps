import type { Option } from './common';
import type { ApiLeadSource } from './api';

export type Stage =
  | 'new'
  | 'nurture'
  | 'warm'
  | 'hot'
  | 'sale'
  | 'won'
  | 'lost';

export type LeadFilterTab = 'all' | 'hot' | 'overdue';
export type LeadSort = 'score' | 'createdAt' | 'lastActivityAt';

export type Lead = {
  id: string;
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  manychatId?: string;
  messengerId?: string;
  zaloUid?: string;
  leadSource?: ApiLeadSource;
  source?: string;
  campaignCode?: string;
  campaign?: string;
  courseName?: string;
  note?: string;
  currentLevel?: string;
  careerGoal?: string;
  painPoint?: string;
  startTimeline?: string;
  preferredChannel?: string;
  doNotContact?: boolean;
  fitScore?: number;
  engagementScore?: number;
  intentScore?: number;
  avatarUri?: string | null;
  stage: Stage;
  score: number;
  ownerId?: string;
  ownerName?: string;
  createdAt?: Date | null;
  lastActivityAt?: Date | null;
  nextActionAt?: Date | null;
  nextTask?: {
    title: string;
    dueAt: Date;
    overdue: boolean;
  };
  tags?: string[];
};

export type ActivityType = 'call' | 'message' | 'email' | 'meeting' | 'note' | 'follow_up';

export type Activity = {
  id: string;
  type: ActivityType;
  title?: string;
  content?: string;
  at: Date;
  authorName?: string;
  durationMin?: number | null;
};

export type Opportunity = {
  id: string;
  name: string;
  amount: number;
  stage: Stage;
  probability?: number;
  expectedCloseAt?: Date | null;
};

export type CustomFieldType = 'text' | 'number' | 'date' | 'select' | 'multiselect' | 'boolean';

export type CustomFieldDef = {
  key: string;
  label: string;
  type: CustomFieldType;
  required?: boolean;
  options?: Option[];
};

export type CustomFieldValues = Record<string, unknown>;
