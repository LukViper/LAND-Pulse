const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  (process.env.NODE_ENV === 'production' ? '/api/backend' : 'http://localhost:8000');

export { API_BASE };

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  institution: string | null;
}

export interface Document {
  id: number;
  title: string;
  description: string | null;
  category: string;
  tags: string | null;
  file_hash: string;
  blockchain_tx: string | null;
  created_at: string;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function setToken(token: string) {
  localStorage.setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function setUser(user: User) {
  localStorage.setItem('user', JSON.stringify(user));
}

export function getUser(): User | null {
  if (typeof window === 'undefined') return null;
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    apiFetch<{ access_token: string }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => apiFetch<User>('/api/v1/auth/me'),

  demoAccounts: () => apiFetch<Array<{ email: string; password: string; role: string }>>('/api/v1/auth/demo-accounts'),

  getDocuments: (params?: { category?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set('category', params.category);
    if (params?.search) q.set('search', params.search);
    return apiFetch<{ documents: Document[]; total: number }>(`/api/v1/documents?${q}`);
  },

  uploadDocument: (formData: FormData) =>
    apiFetch<Document>('/api/v1/documents/upload', { method: 'POST', body: formData }),

  search: (query: string, limit = 10) =>
    apiFetch<{ results: SearchResult[]; count: number }>('/api/v1/search', {
      method: 'POST',
      body: JSON.stringify({ query, limit }),
    }),

  ask: (question: string) =>
    apiFetch<{ answer: string; sources: Array<{ document_id: number; title: string; similarity: number }> }>(
      '/api/v1/search/ask',
      { method: 'POST', body: JSON.stringify({ question }) }
    ),

  getKPIs: () => apiFetch<Record<string, number>>('/api/v1/geo/kpis'),

  getLandUseTrends: () => apiFetch<Array<{ state: string; agriculture: number; urban: number; forest: number }>>('/api/v1/geo/land-use-trends'),

  getDisputeStats: () => apiFetch<Array<{ state: string; disputes: number }>>('/api/v1/geo/dispute-stats'),

  getDistricts: (layer = 'all') => apiFetch<GeoJSONFeatureCollection>(`/api/v1/geo/districts?layer=${layer}`),

  getDistrictDetail: (code: string) => apiFetch<DistrictDetail>(`/api/v1/geo/districts/${code}`),

  policySimulation: (mutation_days: number, digitalization_pct: number, state_name: string) =>
    apiFetch<PolicySimResult>('/api/v1/geo/policy-simulation', {
      method: 'POST',
      body: JSON.stringify({
        mutation_turnaround_days: mutation_days,
        digitalization_pct: digitalization_pct,
        state_name,
      }),
    }),

  getStateBaselines: () =>
    apiFetch<{ states: Record<string, StateBaseline>; national: Record<string, unknown> }>(
      '/api/v1/geo/state-baselines'
    ),

  getWorkspaces: () => apiFetch<Workspace[]>('/api/v1/workspaces'),

  getWorkspace: (id: number) => apiFetch<WorkspaceDetail>(`/api/v1/workspaces/${id}`),

  createWorkspace: (name: string, description: string) =>
    apiFetch<{ id: number }>('/api/v1/workspaces', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),

  addComment: (workspaceId: number, content: string) =>
    apiFetch('/api/v1/workspaces/' + workspaceId + '/comments', {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  getInnovationItems: () => apiFetch<InnovationItem[]>('/api/v1/innovation'),

  getAuditLogs: () => apiFetch<AuditLog[]>('/api/v1/audit-logs'),

  getIntegrations: () => apiFetch<{ endpoints: IntegrationEndpoint[] }>('/api/v1/integrations'),
};

export interface SearchResult {
  document_id: number;
  title: string;
  category: string;
  snippet: string;
  similarity: number;
}

export interface GeoJSONFeatureCollection {
  type: string;
  features: Array<{ type: string; geometry: object; properties: Record<string, unknown> }>;
}

export interface DistrictDetail {
  district_code: string;
  district_name: string;
  state_name: string;
  land_use: { agriculture_pct: number; urban_pct: number; forest_pct: number };
  dispute_count: number;
  climate_vulnerability_index: number;
  dilrmp_completion_pct: number;
  mutation_turnaround_days: number;
}

export interface PolicySimResult {
  state: string;
  baseline: {
    dilrmp_completion_pct: number;
    avg_mutation_days: number;
    disputes_per_1000: number;
    source: string;
  };
  inputs: { mutation_turnaround_days: number; digitalization_pct: number };
  outputs: {
    projected_disputes_per_1000: number;
    dispute_reduction_pct: number;
    administrative_efficiency_pct: number;
    citizen_satisfaction_index: number;
    estimated_annual_disputes_prevented: number;
  };
  timeline_months: Array<{ month: number; disputes: number }>;
  data_sources: string[];
}

export interface StateBaseline {
  dilrmp_pct: number;
  avg_mutation_days: number;
  disputes_per_1000: number;
  source: string;
}

export interface Workspace {
  id: number;
  name: string;
  description: string | null;
  member_count: number;
}

export interface WorkspaceDetail {
  id: number;
  name: string;
  description: string | null;
  members: Array<{ id: number; name: string; role: string }>;
  comments: Array<{ id: number; content: string; author: string; created_at: string }>;
  document_ids: number[];
}

export interface InnovationItem {
  id: number;
  title: string;
  description: string | null;
  item_type: string;
  status: string;
  deadline: string | null;
  link: string | null;
}

export interface AuditLog {
  id: number;
  action: string;
  resource_type: string;
  resource_id: string | null;
  details: string | null;
  created_at: string;
}

export interface IntegrationEndpoint {
  name: string;
  method: string;
  path: string;
  description: string;
  status: string;
}
