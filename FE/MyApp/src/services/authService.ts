import {
  apiRequest,
  clearAuthTokens,
  jsonBody,
  setAuthTokens,
} from './apiClient';
import { clearCurrentBackendUser, setCurrentBackendUser } from './demoRoleService';
import type {
  ApiAuthTokens,
  ApiChangePasswordRequest,
  ApiForgotPasswordRequest,
  ApiLoginRequest,
  ApiRegisterRequest,
  ApiResetPasswordRequest,
  ApiUserResponse,
} from '../types/api';

async function authenticate(path: '/auth/login' | '/auth/register', input: ApiLoginRequest | ApiRegisterRequest) {
  const tokens = await apiRequest<ApiAuthTokens>(
    path,
    { method: 'POST', ...jsonBody(input), skipAuth: true },
  );
  if (!tokens.token || !tokens.refreshToken) throw new Error('Backend không trả về đầy đủ token.');
  await setAuthTokens(tokens);
  const user = await getCurrentUser();
  setCurrentBackendUser(user);
  return tokens;
}

export function login(input: ApiLoginRequest) {
  return authenticate('/auth/login', input);
}

export function registerAccount(input: ApiRegisterRequest) {
  return authenticate('/auth/register', input);
}

export async function logout() {
  try {
    await apiRequest<void>('/auth/logout', { method: 'POST' });
  } finally {
    await clearAuthTokens();
    clearCurrentBackendUser();
  }
}

export function getCurrentUser() {
  return apiRequest<ApiUserResponse>('/auth/me');
}

export function forgotPassword(input: ApiForgotPasswordRequest) {
  return apiRequest<void>('/auth/forgot-password', { method: 'POST', ...jsonBody(input) });
}

export function changePassword(input: ApiChangePasswordRequest) {
  return apiRequest<void>('/auth/change-password', { method: 'POST', ...jsonBody(input) });
}

export function resetPassword(input: ApiResetPasswordRequest) {
  return apiRequest<void>('/auth/reset-password', {
    method: 'POST',
    ...jsonBody(input),
    skipAuth: true,
  });
}
