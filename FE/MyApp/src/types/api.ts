export type ApiUserRole = 'ADMIN' | 'MANAGER' | 'STAFF';
export type ApiUserStatus = 'ACTIVE' | 'LOCKED';
export type ApiLeadStage = 'NEW' | 'NURTURE' | 'WARM' | 'HOT' | 'SALE' | 'WON' | 'LOST';
export type ApiLeadSource =
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'LANDING_PAGE'
  | 'GOOGLE_FORM'
  | 'ZALO'
  | 'WEBSITE'
  | 'REFERRAL'
  | 'OTHER';
export const API_LEAD_SOURCES: readonly ApiLeadSource[] = [
  'FACEBOOK',
  'INSTAGRAM',
  'LANDING_PAGE',
  'GOOGLE_FORM',
  'ZALO',
  'WEBSITE',
  'REFERRAL',
  'OTHER',
];
export function isApiLeadSource(value: string): value is ApiLeadSource {
  return API_LEAD_SOURCES.includes(value as ApiLeadSource);
}
export type ApiActivityType =
  | 'CALL'
  | 'MESSAGE'
  | 'EMAIL'
  | 'ZALO'
  | 'MEETING'
  | 'NOTE'
  | 'FOLLOW_UP'
  | 'CONSULTATION';
export const API_ACTIVITY_TYPES: readonly ApiActivityType[] = [
  'CALL',
  'MESSAGE',
  'EMAIL',
  'ZALO',
  'MEETING',
  'NOTE',
  'FOLLOW_UP',
  'CONSULTATION',
];
export type ApiActivityResult =
  | 'CONNECTED'
  | 'NO_ANSWER'
  | 'INTERESTED'
  | 'NOT_INTERESTED'
  | 'CALLBACK'
  | 'SUCCESS'
  | 'FAILED'
  | 'OTHER'
  | 'RESPONDED'
  | 'REQUEST_QUOTE'
  | 'CONSULTATION_ATTENDED'
  | 'QUOTE_SENT'
  | 'REGISTERED_PAID'
  | 'REFUSED'
  | 'INSUFFICIENT_BUDGET'
  | 'CHOSE_COMPETITOR'
  | 'NOT_FIT'
  | 'NO_RESPONSE_7D'
  | 'UNREACHABLE';
export const API_ACTIVITY_RESULTS: readonly ApiActivityResult[] = [
  'CONNECTED',
  'NO_ANSWER',
  'INTERESTED',
  'NOT_INTERESTED',
  'CALLBACK',
  'SUCCESS',
  'FAILED',
  'OTHER',
  'RESPONDED',
  'REQUEST_QUOTE',
  'CONSULTATION_ATTENDED',
  'QUOTE_SENT',
  'REGISTERED_PAID',
  'REFUSED',
  'INSUFFICIENT_BUDGET',
  'CHOSE_COMPETITOR',
  'NOT_FIT',
  'NO_RESPONSE_7D',
  'UNREACHABLE',
];
export type ApiAppointmentStatus = 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type ApiAppointmentChannel =
  | 'PHONE'
  | 'MESSENGER'
  | 'ZALO'
  | 'EMAIL'
  | 'GOOGLE_MEET'
  | 'OFFLINE'
  | 'OTHER';
export type ApiAppointmentResult = 'INTERESTED' | 'NOT_INTERESTED' | 'CALLBACK' | 'SUCCESS' | 'FAILED' | 'OTHER';
export type ApiLeadScoreRule = {
  id: number;
  ruleCode: string;
  description: string;
  scoreChange: number;
  fixedStage: ApiLeadStage | null;
};
export type ApiNotificationType =
  | 'APPOINTMENT_CREATED'
  | 'APPOINTMENT_UPDATED'
  | 'APPOINTMENT_CANCELLED'
  | 'APPOINTMENT_REMINDER'
  | 'APPOINTMENT_COMPLETED'
  | 'LEAD_ASSIGNED'
  | 'LEAD_UPDATED'
  | 'LEAD_HOT'
  | 'SYSTEM';
export type ApiNotificationReferenceType = 'APPOINTMENT' | 'LEAD' | 'SYSTEM';

export type ApiRegisterRequest = {
  fullName: string;
  email: string;
  password: string;
};

export type ApiLoginRequest = { email: string; password: string };
export type ApiAuthTokens = { token: string; tokenType: string; refreshToken: string };
export type ApiResetPasswordRequest = { token: string; newPassword: string };
export type ApiForgotPasswordRequest = { email: string };
export type ApiChangePasswordRequest = { oldPassword: string; newPassword: string };
export type ApiAdminResetPasswordRequest = { newPassword: string };

export type ApiUserResponse = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  organizationId: number | null;
  organizationName: string | null;
  role: ApiUserRole;
  status: ApiUserStatus;
  createdAt: string;
  updatedAt: string;
};

export type ApiCurrentUserResponse = Omit<ApiUserResponse, 'createdAt' | 'updatedAt'>;
export type ApiLoginResponse = {
  success: boolean;
  code: string;
  message: string;
  data: ApiAuthTokens;
};

export type ApiPageQuery = { page?: number; size?: number };
export type ApiLeadQuery = ApiPageQuery & {
  search?: string;
  stage?: ApiLeadStage;
  source?: ApiLeadSource;
  ownerId?: number;
  createdFrom?: string;
  createdTo?: string;
  followUpFrom?: string;
  followUpTo?: string;
  closed?: boolean;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
};
export type ApiAdminUsersQuery = ApiPageQuery & {
  role?: ApiUserRole;
  status?: ApiUserStatus;
  search?: string;
};
export type ApiAssignedLeadsQuery = ApiPageQuery & {
  stage?: ApiLeadStage;
  source?: ApiLeadSource;
  search?: string;
};
export type ApiAppointmentsQuery = ApiPageQuery & {
  from?: string;
  to?: string;
  status?: ApiAppointmentStatus;
};
export type ApiNotificationsQuery = ApiPageQuery & {
  type?: ApiNotificationType;
  unreadOnly?: boolean;
};

export type ApiCreateLeadRequest = {
  fullName: string;
  phone: string;
  courseId: number;
  email?: string;
  manychatId?: string;
  messengerId?: string;
  zaloUid?: string;
  leadSource?: ApiLeadSource;
  campaignCode?: string;
  currentLevel?: string;
  careerGoal?: string;
  painPoint?: string;
  startTimeline?: string;
  preferredChannel?: string;
};

export type ApiUpdateLeadRequest = {
  fullName?: string;
  phone?: string;
  email?: string;
  currentLevel?: string;
  careerGoal?: string;
  painPoint?: string;
  startTimeline?: string;
  preferredChannel?: string;
  doNotContact?: boolean;
};

export type ApiAssignLeadRequest = { ownerId: number };

export type ApiLeadResponse = {
  id: number;
  fullName: string;
  phone: string | null;
  email?: string;
  manychatId: string | null;
  messengerId: string | null;
  zaloUid: string | null;
  leadSource: ApiLeadSource | null;
  campaignCode: string | null;
  currentLevel: string | null;
  careerGoal: string | null;
  painPoint: string | null;
  startTimeline: string | null;
  preferredChannel: string | null;
  fitScore: number;
  engagementScore: number;
  intentScore: number;
  totalScore: number;
  leadStage: ApiLeadStage | null;
  ownerId: number | null;
  ownerName: string | null;
  lastActivityAt: string | null;
  nextActionAt: string | null;
  doNotContact: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ApiBulkAssignLeadsRequest = { leadIds: number[]; ownerId: number };
export type ApiBulkAssignLeadsResponse = {
  assignedLeadIds: number[];
  failed: { leadId: number; reason: string }[];
};

export type ApiCreateActivityRequest = {
  activityType: ApiActivityType;
  result?: ApiActivityResult;
  content: string;
  nextAction?: string | null;
  nextActionAt?: string | null;
  appointmentId?: number;
};

export type ApiActivityResponse = {
  id: number;
  leadId: number;
  appointmentId?: number | null;
  activityType: ApiActivityType;
  result: ApiActivityResult | null;
  content: string;
  nextAction: string | null;
  nextActionAt: string | null;
  createdBy: number;
  createdByName: string;
  createdAt: string;
};

export type ApiCreateAppointmentRequest = {
  title: string;
  appointmentAt: string;
  durationMinutes: number;
  channel: ApiAppointmentChannel;
  note?: string | null;
};

export type ApiUpdateAppointmentRequest = ApiCreateAppointmentRequest;
export type ApiCancelAppointmentRequest = { reason: string };
export type ApiCompleteAppointmentRequest = {
  ruleCode: string;
  note?: string | null;
  nextAppointmentAt?: string | null;
  nextAppointmentTitle?: string | null;
  nextAppointmentDurationMinutes?: number | null;
  nextAppointmentChannel?: ApiAppointmentChannel | null;
};
export type ApiAppointmentData = {
  id: number;
  leadId: number;
  leadName: string;
  ownerId: number;
  ownerName: string;
  title: string;
  appointmentAt: string;
  durationMinutes: number;
  channel: ApiAppointmentChannel;
  status: ApiAppointmentStatus;
  result: ApiAppointmentResult | null;
  note: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ApiNotificationData = {
  id: number;
  type: ApiNotificationType;
  title: string;
  message: string;
  referenceType: ApiNotificationReferenceType | null;
  referenceId: number | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

export type ApiPageMetadata = {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type ApiPage<T> = { content: T[] } & ApiPageMetadata;
export type ApiCourse = { id: number; code: string; name: string };
export type ApiLeadImportPreview = {
  importId: string;
  totalRows: number;
  validRows: number;
  skippedRows: number;
  rows: { rowNumber: number; status: 'VALID' | 'SKIPPED'; reason: string | null }[];
};
export type ApiLeadImportResult = {
  importId: string;
  totalRows: number;
  createdRows: number;
  skippedRows: number;
  failedRows: number;
};
export type ApiLeadScoreEvent = {
  id: number;
  leadId: number;
  ruleCode: string;
  scoreChange: number;
  description: string;
  scoreAfter: number;
  createdAt: string;
};
export type ApiTopLead = {
  leadId: number;
  leadName: string;
  totalScore: number;
  leadStatus: ApiLeadStage;
  ownerId: number | null;
  ownerName: string | null;
  courseName: string | null;
};
export type ApiOrganization = {
  id: number;
  name: string;
  code: string;
  contactEmail: string | null;
  phone: string | null;
  address: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  userCount: number;
  createdAt: string;
  updatedAt: string;
};
export type ApiOrganizationRequest = {
  name: string;
  code: string;
  contactEmail?: string;
  phone?: string;
  address?: string;
};
export type ApiAdminUserRequest = {
  fullName: string;
  email: string;
  phone?: string;
  organizationId: number;
  role: ApiUserRole;
  password?: string;
};
export type ApiIntegrationConfig = {
  channel: string;
  enabled: boolean;
  hasCredential: boolean;
  hasWebhookSecret: boolean;
};
export type ApiIntegrationConfigRequest = {
  enabled: boolean;
  credential?: string;
  webhookSecret?: string;
};
export type ApiLeadScoreRuleUpdateRequest = {
  rules: { id: number; ruleCode: string; scoreChange: number; fixedStage: ApiLeadStage | null }[];
};
export type ApiErrorResponse = {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  path: string;
  details: Record<string, unknown>;
};

export type ApiNotificationEnvelope<T> = {
  success: boolean;
  code: string;
  message: string;
  data: T;
};
