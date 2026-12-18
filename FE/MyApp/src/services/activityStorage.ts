import type { ActivityRecord } from '../types/activity';

const WEB_STORAGE_KEY = 'myapp.activities.v1';

function restoreDates(activity: ActivityRecord): ActivityRecord {
  return {
    ...activity,
    at: new Date(activity.at),
    recordedAt: activity.recordedAt ? new Date(activity.recordedAt) : undefined,
    nextAction: activity.nextAction
      ? { ...activity.nextAction, at: new Date(activity.nextAction.at) }
      : undefined,
  };
}

export function loadSavedActivities(): ActivityRecord[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const saved = JSON.parse(localStorage.getItem(WEB_STORAGE_KEY) ?? '[]') as ActivityRecord[];
    return saved.map(restoreDates);
  } catch (error) {
    console.warn('Không thể đọc activity đã lưu.', error);
    return [];
  }
}

export function saveActivity(activity: ActivityRecord): void {
  const payload = JSON.stringify(activity);
  if (typeof localStorage === 'undefined') return;
  const saved = loadSavedActivities().filter((item) => item.id !== activity.id);
  saved.unshift(activity);
  localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(saved));
}
