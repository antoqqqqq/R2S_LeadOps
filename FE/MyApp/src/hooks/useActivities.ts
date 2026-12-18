import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { dayDiff, startOfDay } from '../components/lead/dateUtils';
import { ACTIVITY_PAGE_SIZE } from '../constants/activities';
import { getActivities, refreshActivities, saveActivityResult } from '../services/activityService';
import { getLeads, refreshLeads } from '../services/leadService';
import type { ActivityFilter, ActivityRecord } from '../types/activity';

export const PAGE_SIZE = ACTIVITY_PAGE_SIZE;

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function activityGroup(activity: ActivityRecord, today: Date): ActivityFilter {
  const relevantDate = activity.completed && activity.recordedAt ? activity.recordedAt : activity.at;
  const difference = dayDiff(startOfDay(relevantDate), today);
  if (difference < 0) return 'overdue';
  if (difference === 0) return 'today';
  return 'upcoming';
}

export function useActivities() {
  const [activities, setActivities] = useState(getActivities);
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ActivityFilter>('today');
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [refreshing, setRefreshing] = useState(false);
  const today = useMemo(() => startOfDay(new Date()), []);

  useEffect(() => {
    let active = true;
    refreshLeads().then((leads) => Promise.all(
      leads.map((lead) => refreshActivities(lead.id)),
    ).then(() => {
      if (active) setActivities(getActivities());
    })).catch(() => {
      if (active) setActivities(getActivities());
    });
    return () => { active = false; };
  }, []);

  const searchedActivities = useMemo(() => {
    const text = normalizeText(query.trim());
    return activities.filter((activity) => {
      if (!text) return true;
      return [
        activity.title,
        activity.contactName,
        activity.contactType,
        activity.note,
        activity.resultNote,
        activity.ownerName,
      ].some((value) => value && normalizeText(value).includes(text));
    });
  }, [activities, query]);

  const counts = useMemo(() => ({
    today: searchedActivities.filter((activity) => !activity.completed && activityGroup(activity, today) === 'today').length,
    overdue: searchedActivities.filter((activity) => !activity.completed && activityGroup(activity, today) === 'overdue').length,
    upcoming: searchedActivities.filter((activity) => !activity.completed && activityGroup(activity, today) === 'upcoming').length,
  }), [searchedActivities, today]);

  const selectedActivities = useMemo(() => searchedActivities
    .filter((activity) => activityGroup(activity, today) === activeTab)
    .sort((a, b) => a.at.getTime() - b.at.getTime()), [activeTab, searchedActivities, today]);
  const visibleActivities = selectedActivities.slice(0, pageSize);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setActivities(getActivities());
      setPageSize(PAGE_SIZE);
      setRefreshing(false);
    }, 300);
  }, []);

  const updateQuery = (value: string) => {
    setQuery(value);
    setPageSize(PAGE_SIZE);
  };

  const selectTab = (tab: ActivityFilter) => {
    setActiveTab(tab);
    setPageSize(PAGE_SIZE);
  };

  const recordResult = (id: string, result: string) => {
    saveActivityResult(id, result).then(() => {
      setActivities(getActivities());
      Alert.alert('Đã cập nhật hoạt động', 'Kết quả và Lead Score đã được cập nhật.');
    }).catch((error) => {
      Alert.alert(
        'Không thể cập nhật hoạt động',
        error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định.',
      );
    });
    return true;
  };

  return {
    query,
    updateQuery,
    activeTab,
    selectTab,
    counts,
    refreshing,
    refresh,
    visibleActivities,
    selectedActivities,
    pageSize,
    setPageSize,
    recordResult,
  };
}
