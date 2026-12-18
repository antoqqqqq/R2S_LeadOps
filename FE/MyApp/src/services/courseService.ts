import type { ApiCourse } from '../types/api';
import { apiRequest } from './apiClient';

export function getActiveCourses() {
  return apiRequest<ApiCourse[]>('/courses');
}
