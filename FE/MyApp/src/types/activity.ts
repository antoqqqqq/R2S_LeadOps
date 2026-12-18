import type { ActivityType, Lead, Stage } from './lead';
import type { ApiActivityResult, ApiActivityType, ApiCreateActivityRequest } from './api';

export type ActivityFilter = 'today' | 'overdue' | 'upcoming';

export type NextActionRecord = {
  at: Date;
  title: string;
  ownerName: string;
};

export type ActivityRecord = {
  id: string;
  title: string;
  type: ActivityType;
  apiActivityType?: ApiActivityType;
  result?: ApiActivityResult;
  contactName: string;
  contactType: 'Lead' | 'Customer';
  leadId?: string;
  appointmentId?: string;
  stage?: Stage;
  campaign?: string;
  at: Date;
  ownerName: string;
  ownerRole: string;
  note: string;
  durationMin?: number;
  connected?: boolean;
  completed: boolean;
  resultNote?: string;
  recordedAt?: Date;
  nextAction?: NextActionRecord;
};

export type CreateActivityValues = ApiCreateActivityRequest;

export type CreateActivityInput = { lead: Lead; values: CreateActivityValues };
