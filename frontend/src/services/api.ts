import axios, { type AxiosError } from 'axios';
import type {
  ApiResponse, Lead, User, LeadFilters,
  CreateLeadPayload, UpdateLeadPayload,
  AuthCredentials, RegisterPayload, PaginationMeta,
} from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError<ApiResponse<unknown>>) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', payload),
  login: (payload: AuthCredentials) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', payload),
  getMe: () => api.get<ApiResponse<{ user: User }>>('/auth/me'),
};

// Leads
export const leadsApi = {
  getAll: (filters: LeadFilters) => {
    const params: Record<string, string | number> = {};
    if (filters.status) params.status = filters.status;
    if (filters.source) params.source = filters.source;
    if (filters.search) params.search = filters.search;
    if (filters.sort) params.sort = filters.sort;
    if (filters.page) params.page = filters.page;
    return api.get<ApiResponse<Lead[]> & { meta: PaginationMeta }>('/leads', { params });
  },
  getById: (id: string) => api.get<ApiResponse<Lead>>(`/leads/${id}`),
  create: (payload: CreateLeadPayload) => api.post<ApiResponse<Lead>>('/leads', payload),
  update: (id: string, payload: UpdateLeadPayload) => api.put<ApiResponse<Lead>>(`/leads/${id}`, payload),
  delete: (id: string) => api.delete<ApiResponse<null>>(`/leads/${id}`),
  exportCsv: async () => {
    const res = await api.get('/leads/export/csv', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data as BlobPart]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
