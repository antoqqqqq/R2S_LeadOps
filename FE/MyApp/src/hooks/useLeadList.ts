import { useEffect, useMemo, useState } from 'react';
import type { Lead, LeadFilterTab, LeadSort, Stage } from '../types/lead';
import type { ApiLeadStage } from '../types/api';
import { LEAD_PAGE_SIZE } from '../constants/leads';
import { refreshLeads } from '../services/leadService';
import { useDemoAccount } from './useDemoAccount';

const PAGE_SIZE = LEAD_PAGE_SIZE;
function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function isOverdue(lead: Lead) {
  return lead.nextTask?.overdue ?? Boolean(lead.nextActionAt && lead.nextActionAt.getTime() < Date.now());
}

export function useLeadList() {
  useDemoAccount();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<LeadFilterTab>('all');
  const [stageFilter, setStageFilter] = useState<Stage | 'all'>('all');
  const [emailOnly, setEmailOnly] = useState(false);
  const [sortBy, setSortBy] = useState<LeadSort>('score');
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [sheetMode, setSheetMode] = useState<'filter' | 'sort' | null>(null);
  const [apiLeads, setApiLeads] = useState<Lead[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const apiStage = stageFilter === 'all' ? undefined : stageFilter.toUpperCase() as ApiLeadStage;
    refreshLeads(query, apiStage ? { stage: apiStage } : {}).then((leads) => {
      if (active) {
        setApiLeads(leads);
        setLoadError(null);
      }
    }).catch(() => {
      if (active) {
        setLoadError('Không thể tải danh sách Lead từ backend.');
      }
    });
    return () => {
      active = false;
    };
  }, [query, stageFilter]);

  const text = normalizeText(query.trim());
  const digits = query.replace(/\D/g, '');
  const baseLeads = useMemo(() => apiLeads.filter((lead) => {
    if (stageFilter !== 'all' && lead.stage !== stageFilter) return false;
    if (emailOnly && !lead.email) return false;
    if (!text) return true;

    const textMatches = [lead.name, lead.company, lead.email, lead.source, lead.ownerName]
      .some((value) => value && normalizeText(value).includes(text));
    const phoneMatches = digits.length > 0 && lead.phone?.replace(/\D/g, '').includes(digits);
    return textMatches || phoneMatches;
  }), [apiLeads, digits, emailOnly, stageFilter, text]);

  const counts = useMemo(() => ({
    all: baseLeads.length,
    hot: baseLeads.filter((lead) => lead.stage === 'hot').length,
    overdue: baseLeads.filter(isOverdue).length,
  }), [baseLeads]);

  const sortedLeads = useMemo(() => {
    const filtered = baseLeads.filter((lead) => {
      if (activeTab === 'hot') return lead.stage === 'hot';
      if (activeTab === 'overdue') return isOverdue(lead);
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      const aDate = sortBy === 'createdAt' ? a.createdAt : a.lastActivityAt;
      const bDate = sortBy === 'createdAt' ? b.createdAt : b.lastActivityAt;
      return (bDate?.getTime() ?? 0) - (aDate?.getTime() ?? 0);
    });
  }, [activeTab, baseLeads, sortBy]);

  const updateQuery = (value: string) => {
    setQuery(value);
    setPageSize(PAGE_SIZE);
  };

  const selectTab = (tab: LeadFilterTab) => {
    setActiveTab(tab);
    setPageSize(PAGE_SIZE);
  };

  const visibleLeads = sortedLeads.slice(0, pageSize);

  return {
    query,
    updateQuery,
    activeTab,
    selectTab,
    stageFilter,
    setStageFilter,
    emailOnly,
    setEmailOnly,
    sortBy,
    setSortBy,
    pageSize,
    setPageSize,
    sheetMode,
    setSheetMode,
    counts,
    sortedLeads,
    visibleLeads,
    filterCount: Number(stageFilter !== 'all') + Number(emailOnly),
    loadError,
  };
}
