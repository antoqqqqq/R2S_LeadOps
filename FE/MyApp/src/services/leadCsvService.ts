import type { CreateLeadInput } from './leadService';
import { mockData } from '../data/mockdata';
import { File as ExpoFile, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { apiRequest, jsonBody } from './apiClient';
import {
  isApiLeadSource,
  type ApiCourse,
  type ApiCreateLeadRequest,
  type ApiLeadImportPreview,
  type ApiLeadImportResult,
  type ApiLeadSource,
} from '../types/api';

export type CsvField = keyof ApiCreateLeadRequest;
export type CsvColumnMapping = Record<CsvField, string>;
export type CsvRowResult = { rowNumber: number; values: CreateLeadInput; error?: string };
export type ParsedCsv = { headers: string[]; rows: string[][] };

export const CSV_FIELDS: { key: CsvField; label: string; required?: boolean; candidates: string[] }[] = [
  { key: 'fullName', label: 'Họ và tên (fullName)', required: true, candidates: ['name', 'full name', 'full_name', 'fullname', 'ho ten', 'ho va ten', 'hoten', 'ten'] },
  { key: 'phone', label: 'Số điện thoại (phone)', required: true, candidates: ['phone', 'phone number', 'mobile', 'so dien thoai', 'sdt'] },
  { key: 'courseId', label: 'Mã khóa học (courseId)', required: true, candidates: ['course id', 'courseid', 'course_id', 'ma khoa hoc', 'khoa hoc id'] },
  { key: 'email', label: 'Email', candidates: ['email', 'e-mail'] },
  { key: 'leadSource', label: 'Mã nguồn Lead (leadSource)', candidates: ['source', 'lead source', 'leadsource', 'lead_source', 'nguon', 'nguon lead'] },
  { key: 'campaignCode', label: 'Mã chiến dịch (campaignCode)', candidates: ['campaign', 'campaign code', 'campaigncode', 'campaign_code', 'chien dich'] },
  { key: 'currentLevel', label: 'Trình độ hiện tại (currentLevel)', candidates: ['current level', 'currentlevel', 'current_level', 'trinh do hien tai'] },
  { key: 'careerGoal', label: 'Mục tiêu nghề nghiệp (careerGoal)', candidates: ['career goal', 'careergoal', 'career_goal', 'muc tieu nghe nghiep'] },
  { key: 'painPoint', label: 'Khó khăn / nhu cầu (painPoint)', candidates: ['pain point', 'painpoint', 'pain_point', 'kho khan', 'nhu cau'] },
  { key: 'startTimeline', label: 'Thời gian dự kiến bắt đầu (startTimeline)', candidates: ['start timeline', 'starttimeline', 'start_timeline', 'thoi gian bat dau'] },
  { key: 'preferredChannel', label: 'Kênh liên hệ mong muốn (preferredChannel)', candidates: ['preferred channel', 'preferredchannel', 'preferred_channel', 'kenh lien he'] },
  { key: 'manychatId', label: 'Manychat ID (manychatId)', candidates: ['manychat id', 'manychatid', 'manychat_id'] },
  { key: 'messengerId', label: 'Messenger ID (messengerId)', candidates: ['messenger id', 'messengerid', 'messenger_id'] },
  { key: 'zaloUid', label: 'Zalo UID (zaloUid)', candidates: ['zalo uid', 'zalouid', 'zalo_uid'] },
];

export const EMPTY_CSV_MAPPING: CsvColumnMapping = {
  fullName: '',
  phone: '',
  courseId: '',
  email: '',
  leadSource: '',
  campaignCode: '',
  currentLevel: '',
  careerGoal: '',
  painPoint: '',
  startTimeline: '',
  preferredChannel: '',
  manychatId: '',
  messengerId: '',
  zaloUid: '',
};

function normalizeHeader(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').trim().toLowerCase();
}

export function parseCsv(text: string): ParsedCsv {
  const source = text.replace(/^\uFEFF/, '');
  const firstLine = source.split(/\r\n|\n|\r/, 1)[0] ?? '';
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && source[index + 1] === '\n') index += 1;
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error('Tệp CSV có dấu ngoặc kép chưa được đóng.');
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) throw new Error('CSV cần có dòng tiêu đề và ít nhất một dòng dữ liệu.');

  const headers = rows[0].map((header, index) => header || `Cột ${index + 1}`);
  return { headers, rows: rows.slice(1).map((values) => headers.map((_, index) => values[index] ?? '')) };
}

export function suggestCsvMapping(headers: string[]): CsvColumnMapping {
  const mapping = { ...EMPTY_CSV_MAPPING };
  CSV_FIELDS.forEach(({ key, candidates }) => {
    const candidateSet = new Set(candidates.map(normalizeHeader));
    mapping[key] = headers.find((header) => candidateSet.has(normalizeHeader(header))) ?? '';
  });
  return mapping;
}

function resolveSource(value: string) {
  if (!value) return undefined;
  const normalized = normalizeHeader(value);
  const source = mockData.lead_sources.find((item) =>
    normalizeHeader(item.name) === normalized || normalizeHeader(item.code) === normalized,
  );
  return source && isApiLeadSource(source.code) ? source.code : undefined;
}

export function validateCsvRows(csv: ParsedCsv, mapping: CsvColumnMapping, courses: ApiCourse[] = []): CsvRowResult[] {
  const fieldIndexes = Object.fromEntries(
    CSV_FIELDS.map(({ key }) => [key, mapping[key] ? csv.headers.indexOf(mapping[key]) : -1]),
  ) as Record<CsvField, number>;
  const validHeaders = new Set(csv.headers);
  const usedHeaders = CSV_FIELDS.map(({ key }) => mapping[key]).filter(Boolean);
  const duplicateMappings = usedHeaders.filter((header, index) => usedHeaders.indexOf(header) !== index);
  const mappingError = !mapping.fullName || !mapping.phone || !mapping.courseId
    ? 'Cần ánh xạ cột Họ và tên, Số điện thoại và Mã khóa học.'
    : [...usedHeaders].some((header) => !validHeaders.has(header))
      ? 'Có cột ánh xạ không còn tồn tại.'
      : duplicateMappings.length > 0
        ? 'Mỗi trường cần ánh xạ tới một cột CSV riêng.'
        : undefined;

  return csv.rows.map((row, index) => {
    const value = (key: CsvField) => fieldIndexes[key] < 0 ? '' : (row[fieldIndexes[key]] ?? '').trim();
    const fullName = value('fullName');
    const phone = value('phone');
    const courseId = Number(value('courseId'));
    const email = value('email');
    const sourceValue = value('leadSource');
    const leadSource: ApiLeadSource | undefined = resolveSource(sourceValue);
    const errors = [mappingError];
    if (!fullName) errors.push('Thiếu họ tên.');
    if (!phone) errors.push('Thiếu số điện thoại.');
    if (!Number.isInteger(courseId) || courseId < 1) errors.push('Mã khóa học phải là số nguyên dương.');
    else if (courses.length && !courses.some((course) => course.id === courseId)) errors.push('Khóa học không tồn tại hoặc không hoạt động.');
    if (fullName.length > 100) errors.push('Họ tên vượt quá 100 ký tự.');
    if (phone.length > 20) errors.push('Số điện thoại vượt quá 20 ký tự.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Email không hợp lệ.');
    if (sourceValue && !leadSource) errors.push(`Nguồn "${sourceValue}" không hợp lệ theo API.`);
    return {
      rowNumber: index + 2,
      values: {
        fullName,
        phone,
        courseId: Number.isInteger(courseId) ? courseId : 0,
        email: email || undefined,
        leadSource,
        campaignCode: value('campaignCode') || undefined,
        currentLevel: value('currentLevel') || undefined,
        careerGoal: value('careerGoal') || undefined,
        painPoint: value('painPoint') || undefined,
        startTimeline: value('startTimeline') || undefined,
        preferredChannel: value('preferredChannel') || undefined,
        manychatId: value('manychatId') || undefined,
        messengerId: value('messengerId') || undefined,
        zaloUid: value('zaloUid') || undefined,
      },
      error: errors.filter(Boolean).join(' '),
    };
  });
}

function escapeCsvField(value: string) {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function buildImportCsv(csv: ParsedCsv, mapping: CsvColumnMapping) {
  const headers = CSV_FIELDS.map(({ key }) => key);
  const rows = csv.rows.map((row) => headers.map((key) => {
    const column = mapping[key];
    if (!column) return '';
    const value = row[csv.headers.indexOf(column)]?.trim() ?? '';
    if (key === 'leadSource' && value) return resolveSource(value) ?? value;
    return value;
  }));
  return [headers.join(','), ...rows.map((row) => row.map(escapeCsvField).join(','))].join('\r\n');
}

export async function previewLeadCsv(content: string, fileName: string): Promise<ApiLeadImportPreview> {
  if (new Blob([content]).size > 5 * 1024 * 1024) {
    throw new Error('Tệp CSV sau khi ánh xạ vượt quá giới hạn 5 MB.');
  }
  const formData = new FormData();
  let temporaryFile: ExpoFile | null = null;
  if (Platform.OS === 'web') {
    formData.append('file', new Blob([content], { type: 'text/csv;charset=utf-8' }), fileName);
  } else {
    temporaryFile = new ExpoFile(Paths.cache, `lead-import-${Date.now()}.csv`);
    temporaryFile.create();
    await temporaryFile.write(content);
    formData.append('file', temporaryFile, fileName);
  }
  try {
    return await apiRequest<ApiLeadImportPreview>('/leads/import/preview', {
      method: 'POST',
      data: formData,
    });
  } finally {
    temporaryFile?.delete();
  }
}

export function confirmLeadCsv(importId: string) {
  return apiRequest<ApiLeadImportResult>('/leads/import/confirm', {
    method: 'POST',
    ...jsonBody({ importId }),
  });
}
