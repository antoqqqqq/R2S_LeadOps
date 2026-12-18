import type { DemoAccount, DemoRole } from '../types/dashboard';
import type { ApiCurrentUserResponse } from '../types/api';
import { Platform } from 'react-native';
import {
  ApiRequestError,
  apiRequest,
  clearAuthTokens,
  getAccessToken,
} from './apiClient';

export type { DemoRole } from '../types/dashboard';

const roleNames: Record<string, DemoRole> = {
  STAFF: 'Staff',
  MANAGER: 'Manager',
  ADMIN: 'Admin',
};

let accounts: DemoAccount[] = [];
let currentUserId: string | undefined;
const listeners = new Set<() => void>();
const BACKEND_ACCOUNT_KEY = 'r2s_backend_account';
const pendingAccount: DemoAccount = {
  id: '',
  fullName: '',
  email: '',
  role: 'Staff',
  status: 'UNKNOWN',
};

function getWebStorage(): Storage | null {
  if (Platform.OS !== 'web' || typeof localStorage === 'undefined') return null;
  return typeof localStorage.getItem === 'function'
    && typeof localStorage.setItem === 'function'
    && typeof localStorage.removeItem === 'function'
    ? localStorage
    : null;
}

const storage = getWebStorage();
if (storage) {
  const stored = storage.getItem(BACKEND_ACCOUNT_KEY);
  if (stored) {
    try {
      const account = JSON.parse(stored) as DemoAccount;
      if (account.id && account.fullName && account.email && account.role) {
        accounts = [account];
        currentUserId = account.id;
      }
    } catch {
      storage.removeItem(BACKEND_ACCOUNT_KEY);
    }
  }
}

export function getDemoAccounts() {
  return accounts;
}

export function getDemoAccount() {
  const account = accounts.find((item) => item.id === currentUserId);
  return account ?? pendingAccount;
}

export function getDemoUserId() {
  return getDemoAccount().id;
}

export function getDemoRole(): DemoRole {
  return getDemoAccount().role;
}

export function setDemoUserId(userId: string) {
  if (!accounts.some((account) => account.id === userId)) {
    throw new Error(`Không tìm thấy tài khoản demo ${userId}.`);
  }
  if (currentUserId === userId) return;
  currentUserId = userId;
  listeners.forEach((listener) => listener());
}

export function setCurrentBackendUser(user: ApiCurrentUserResponse) {
  const role = roleNames[user.role];
  if (!role) throw new Error(`Backend trả về role không được hỗ trợ: ${user.role}.`);
  const account: DemoAccount = {
    id: String(user.id),
    fullName: user.fullName,
    email: user.email,
    role,
    status: user.status,
  };
  accounts = [account];
  currentUserId = account.id;
  getWebStorage()?.setItem(BACKEND_ACCOUNT_KEY, JSON.stringify(account));
  listeners.forEach((listener) => listener());
}

export function clearCurrentBackendUser() {
  accounts = [];
  currentUserId = undefined;
  getWebStorage()?.removeItem(BACKEND_ACCOUNT_KEY);

  listeners.forEach((listener) => listener());
}

export async function hydrateCurrentBackendUser() {
  const token = await getAccessToken();
  if (!token) return;
  try {
    const user = await apiRequest<ApiCurrentUserResponse>('/auth/me');
    setCurrentBackendUser(user);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) {
      await clearAuthTokens();
      clearCurrentBackendUser();
    }
    throw error;
  }
}

export function subscribeToDemoAccount(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
