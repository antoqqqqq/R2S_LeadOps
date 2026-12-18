import { useEffect, useSyncExternalStore } from 'react';
import {
  getDemoAccount,
  hydrateCurrentBackendUser,
  subscribeToDemoAccount,
} from '../services/demoRoleService';

export function useDemoAccount() {
  useEffect(() => {
    hydrateCurrentBackendUser().catch(() => undefined);
  }, []);
  return useSyncExternalStore(subscribeToDemoAccount, getDemoAccount, getDemoAccount);
}
