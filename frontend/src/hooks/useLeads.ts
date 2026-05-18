import { useState, useEffect, useCallback } from 'react';
import type { Lead, LeadFilters, PaginationMeta, CreateLeadPayload, UpdateLeadPayload } from '../types';
import { leadsApi } from '../services/api';
import { AxiosError } from 'axios';

interface UseLeadsReturn {
  leads: Lead[];
  meta: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  createLead: (payload: CreateLeadPayload) => Promise<Lead>;
  updateLead: (id: string, payload: UpdateLeadPayload) => Promise<Lead>;
  deleteLead: (id: string) => Promise<void>;
  exportCsv: () => Promise<void>;
}

const useLeads = (filters: LeadFilters): UseLeadsReturn => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const refetch = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    leadsApi.getAll(filters)
      .then((res) => {
        if (!cancelled) {
          setLeads(res.data.data || []);
          setMeta(res.data.meta || null);
        }
      })
      .catch((err: AxiosError<{ message?: string }>) => {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load leads');
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });

    return () => { cancelled = true; };
  }, [filters.status, filters.source, filters.search, filters.sort, filters.page, tick]);

  const createLead = async (payload: CreateLeadPayload): Promise<Lead> => {
    const res = await leadsApi.create(payload);
    refetch();
    return res.data.data!;
  };

  const updateLead = async (id: string, payload: UpdateLeadPayload): Promise<Lead> => {
    const res = await leadsApi.update(id, payload);
    refetch();
    return res.data.data!;
  };

  const deleteLead = async (id: string): Promise<void> => {
    await leadsApi.delete(id);
    refetch();
  };

  const exportCsv = async (): Promise<void> => {
    await leadsApi.exportCsv();
  };

  return { leads, meta, isLoading, error, refetch, createLead, updateLead, deleteLead, exportCsv };
};

export default useLeads;
