/**
 * ReconSense API module. All endpoints are under /api (see backend server.js).
 * Uses client.request() which sends JSON and attaches x-user-id from localStorage when present.
 */
import { api } from './client'

export interface AuthUser {
  id: string
  email: string
  displayName: string
  role: string
  tenantId: string
  tenantName: string
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ user: AuthUser }>('/auth/login', { email, password }),
  me: () => api.get<{ user: AuthUser }>('/auth/me'),
}

export interface SideLabel {
  key: string
  label: string
}

export interface LOBRecord {
  id: string
  name: string
  code: string
  reconLegs: 2 | 3
  sideLabels: SideLabel[]
  createdAt?: string
  updatedAt?: string
}

export const lobsApi = {
  list: () => api.get<{ lobs: LOBRecord[] }>('/lobs'),
  get: (id: string) => api.get<LOBRecord>(`/lobs/${id}`),
  create: (body: { name: string; code?: string; reconLegs?: 2 | 3; sideLabels?: SideLabel[] }) =>
    api.post<LOBRecord>('/lobs', body),
  update: (id: string, body: { name?: string; code?: string; reconLegs?: 2 | 3; sideLabels?: SideLabel[] }) =>
    api.put<LOBRecord>(`/lobs/${id}`, body),
  delete: (id: string) => api.delete(`/lobs/${id}`),
}

export type IngestionMethodId = 'email' | 'website_crawling' | 'sftp' | 'manual'

export interface PartnerRecord {
  id: string
  name: string
  code: string
  logoUrl?: string | null
  commissionDirection: string
  commissionRules?: { type?: string; value?: number }
  lobIds?: string[]
  ingestionMethods?: IngestionMethodId[]
  ingestionConfig?: {
    email?: { address?: string; forwardTo?: string; subjectPattern?: string }
    sftp?: { host?: string; port?: string; path?: string; username?: string; password?: string }
    website_crawling?: { url?: string; schedule?: string; selector?: string }
    manual?: Record<string, unknown>
  }
}

export const partnersApi = {
  list: () => api.get<{ partners: PartnerRecord[] }>('/partners'),
  get: (id: string) => api.get<PartnerRecord>(`/partners/${id}`),
  create: (body: Omit<PartnerRecord, 'id'> & { name: string }) => api.post<PartnerRecord>('/partners', body),
  update: (id: string, body: Partial<PartnerRecord>) => api.put<PartnerRecord>(`/partners/${id}`, body),
  delete: (id: string) => api.delete(`/partners/${id}`),
}

export const reconTypesApi = {
  list: () => api.get<{ reconTypes: Array<{ id: string; name: string; code: string; numberOfSides: number; sideDefinitions: Array<{ key: string; label: string }> }> }>('/recon-types'),
  get: (id: string) => api.get(`/recon-types/${id}`),
  create: (body: { name: string; code?: string; numberOfSides?: number; sideDefinitions?: Array<{ key: string; label: string }> }) => api.post('/recon-types', body),
  update: (id: string, body: unknown) => api.put(`/recon-types/${id}`, body),
  delete: (id: string) => api.delete(`/recon-types/${id}`),
}

export interface Batch {
  id: string
  tenantId: string
  partnerId?: string
  lobId?: string
  reconTypeId?: string
  reconCycleId?: string
  name: string
  state: string
  matchCount: number
  exceptionCount: number
  fileIds: string[]
  createdAt: string
  updatedAt?: string
  partnerName?: string
  lobName?: string
  errorReason?: string
}

export const batchesApi = {
  list: () => api.get<{ batches: Batch[] }>('/batches'),
  get: (id: string) => api.get<Batch>(`/batches/${id}`),
  create: (body: { partnerId?: string; lobId?: string; reconTypeId?: string; name?: string }) =>
    api.post<Batch>('/batches', body),
  runMatching: (id: string) => api.post<{ matchCount: number; exceptionCount: number }>(`/batches/${id}/run-matching`),
}

export interface ReconCycle {
  id: string
  tenantId: string
  lobId: string
  reconTypeId?: string | null
  businessDate: string
  status: string
  createdAt: string
  updatedAt: string
  lobName?: string
  transactionCount?: number
  matchCount?: number
  openExceptionCount?: number
  upstreamMatchedPct?: number
  downstreamMatchedPct?: number
  endToEndPct?: number
  progressPct?: number
  batchIds?: string[]
  lastRun?: { id: string; startedAt: string; state: string; matchCount: number; exceptionCount: number } | null
}

export interface ReconCycleProgress {
  transactionCount: number
  matchCount: number
  openExceptionCount: number
  upstreamMatchedPct: number
  downstreamMatchedPct: number
  endToEndPct: number
  progressPct: number
}

export interface FlowNode {
  partnerId: string
  name: string
  logoUrl: string | null
  ingestionState: 'ingesting' | 'ingested'
  reconciliationState: 'reconciling' | 'reconciled'
  exceptionCount: number
}

export interface ReconCycleFlow {
  centerLabel: string
  collectionNodes: FlowNode[]
  payoutNodes: FlowNode[]
  progressPct: number
  openExceptionCount: number
}

export const reconCyclesApi = {
  list: (params?: { lobId?: string; businessDate?: string }) => {
    const q = new URLSearchParams()
    if (params?.lobId) q.set('lobId', params.lobId)
    if (params?.businessDate) q.set('businessDate', params.businessDate)
    const query = q.toString()
    return api.get<{ cycles: ReconCycle[] }>(query ? `/recon-cycles?${query}` : '/recon-cycles')
  },
  get: (id: string) => api.get<ReconCycle>(`/recon-cycles/${id}`),
  getProgress: (id: string) => api.get<ReconCycleProgress>(`/recon-cycles/${id}/progress`),
  getFlow: (id: string) => api.get<ReconCycleFlow>(`/recon-cycles/${id}/flow`),
  create: (body: { lobId: string; reconTypeId?: string; businessDate?: string }) =>
    api.post<ReconCycle>('/recon-cycles', body),
  runMatching: (id: string) =>
    api.post<{ reconRunId: string; matchCount: number; exceptionCount: number; transactionsProcessed: number }>(
      `/recon-cycles/${id}/run-matching`
    ),
}

export const filesApi = {
  list: (batchId?: string) =>
    api.get<{ files: Array<{ id: string; batchId: string; type: string; originalFilename: string; rowCount: number; status: string; createdAt: string }> }>(
      batchId ? `/files?batchId=${encodeURIComponent(batchId)}` : '/files'
    ),
  upload: (file: File, opts: { batchId?: string; partnerId?: string; lobId?: string; side?: string }) => {
    const form = new FormData()
    form.append('file', file)
    if (opts.batchId) form.append('batchId', opts.batchId)
    if (opts.partnerId) form.append('partnerId', opts.partnerId)
    if (opts.lobId) form.append('lobId', opts.lobId)
    if (opts.side) form.append('side', opts.side)
    const uid = (() => {
      try {
        const raw = localStorage.getItem('reconsense_auth')
        if (!raw) return null
        return (JSON.parse(raw) as { id?: string }).id ?? null
      } catch {
        return null
      }
    })()
    return fetch('/api/files/upload', {
      method: 'POST',
      body: form,
      headers: uid ? { 'x-user-id': uid } : {},
    }).then((r) => {
      if (!r.ok) return r.json().then((e) => Promise.reject(new Error(e.error || r.statusText)))
      return r.json()
    })
  },
}

export interface ExceptionRecord {
  id: string
  batchId: string
  reconCycleId?: string
  batchName?: string
  exceptionType: string
  partnerId?: string
  partnerName?: string
  state: string
  sourceRef: string
  targetRef: string
  amount: number
  currency: string
  assignedToId?: string
  assignedToName?: string
  createdAt: string
  updatedAt?: string
  sourceRecord?: Record<string, string>
  targetRecord?: Record<string, string>
  upstreamRecord?: Record<string, string>
  sasaiRecord?: Record<string, string>
  downstreamRecord?: Record<string, string>
  proposal?: { proposedBy: string; proposedAt: string; resolutionType: string; comment?: string }
  journey?: { upstream: string; sasai: string; downstream: string }
}

export const exceptionsApi = {
  list: (params?: { batchId?: string; reconCycleId?: string; state?: string; partnerId?: string }) => {
    const q = new URLSearchParams()
    if (params?.batchId) q.set('batchId', params.batchId)
    if (params?.reconCycleId) q.set('reconCycleId', params.reconCycleId)
    if (params?.state) q.set('state', params.state)
    if (params?.partnerId) q.set('partnerId', params.partnerId)
    const query = q.toString()
    return api.get<{ exceptions: ExceptionRecord[] }>(query ? `/exceptions?${query}` : '/exceptions')
  },
  get: (id: string) => api.get<ExceptionRecord>(`/exceptions/${id}`),
  update: (id: string, body: Partial<ExceptionRecord>) => api.patch<ExceptionRecord>(`/exceptions/${id}`, body),
  put: (id: string, body: Partial<ExceptionRecord>) => api.put<ExceptionRecord>(`/exceptions/${id}`, body),
}

export const revenueApi = {
  summary: (params?: { lobId?: string; partnerId?: string }) => {
    const q = new URLSearchParams()
    if (params?.lobId) q.set('lobId', params.lobId)
    if (params?.partnerId) q.set('partnerId', params.partnerId)
    const query = q.toString()
    return api.get<{ totalReconciled: number; commissionReceive: number; commissionPay: number; net: number }>(
      query ? `/revenue/summary?${query}` : '/revenue/summary'
    )
  },
  byLob: (params?: { partnerId?: string }) => {
    const q = params?.partnerId ? `?partnerId=${encodeURIComponent(params.partnerId)}` : ''
    return api.get<{ rows: Array<{ lobId: string; lobName: string; totalReconciled: number; commissionReceive: number; commissionPay: number; net: number }> }>(`/revenue/by-lob${q}`)
  },
  byPartner: (params?: { lobId?: string }) => {
    const q = params?.lobId ? `?lobId=${encodeURIComponent(params.lobId)}` : ''
    return api.get<{ rows: Array<{ partnerId: string; partnerName: string; direction: string; totalReconciled: number; commissionReceive: number; commissionPay: number; net: number }> }>(`/revenue/by-partner${q}`)
  },
}

export const approvalsApi = {
  list: () => api.get<{ approvals: Array<{ id: string; batchId: string; batchName: string; amount: number; currency: string; proposedBy: string; resolutionType: string; comment?: string }> }>('/approvals'),
}

export const ingestionApi = {
  getMethods: () =>
    api.get<{ methods: Array<{ id: string; label: string; description: string }> }>('/ingestion/methods'),
  email: (body: { partnerId: string; lobId?: string; side?: string; fileContent?: string; fileName?: string }, file?: File) =>
    file
      ? (() => {
          const form = new FormData()
          form.append('file', file)
          form.append('partnerId', body.partnerId)
          if (body.lobId) form.append('lobId', body.lobId)
          if (body.side) form.append('side', body.side)
          const uid = (() => { try { const r = localStorage.getItem('reconsense_auth'); return r ? (JSON.parse(r) as { id?: string }).id : ''; } catch { return ''; } })()
          return fetch('/api/ingestion/email', { method: 'POST', body: form, headers: uid ? { 'x-user-id': uid } : {} }).then((r) => (r.ok ? r.json() : r.json().then((e) => Promise.reject(new Error((e as { error?: string }).error || r.statusText)))))
        })()
      : api.post<{ file: unknown; batch: unknown; transactionsCreated: number }>('/ingestion/email', body),
  sftpPoll: (body: { partnerId: string; lobId?: string; side?: string }) =>
    api.post<{ file: unknown; batch: unknown; transactionsCreated: number }>('/ingestion/sftp/poll', body),
  websiteCrawlingTrigger: (body: { partnerId: string; lobId?: string; url?: string }) =>
    api.post<{ file: unknown; batch: unknown; transactionsCreated: number }>('/ingestion/website-crawling/trigger', body),
  manual: (formData: FormData) => {
    const uid = (() => { try { const r = localStorage.getItem('reconsense_auth'); return r ? (JSON.parse(r) as { id?: string }).id : ''; } catch { return ''; } })()
    return fetch('/api/ingestion/manual', {
      method: 'POST',
      body: formData,
      headers: uid ? { 'x-user-id': uid } : {},
    }).then((r) => (r.ok ? r.json() : r.json().then((e) => Promise.reject(new Error((e as { error?: string }).error || r.statusText)))))
  },
}

export interface UserRecord {
  id: string
  email: string
  displayName: string
  role: string
  tenantId?: string
  tenantName?: string
  lobIds: string[]
  status: string
  createdAt?: string
  updatedAt?: string
}

export const usersApi = {
  list: () => api.get<{ users: unknown[] }>('/users'),
  get: (id: string) => api.get<UserRecord>(`/users/${id}`),
  create: (body: { email: string; displayName?: string; role?: string; lobIds?: string[] }) => api.post('/users', body),
  update: (id: string, body: unknown) => api.put(`/users/${id}`, body),
}

export interface RoleNavItem {
  to: string
  label: string
  end?: boolean
  roles: string[] | null
}

export interface MatchingFieldsConfig {
  referenceColumn: string
  amountColumn: string
  currencyColumn: string
  dateColumn: string
}

export interface ToleranceConfig {
  amountTolerance: number
  dateToleranceDays: number
}

export const configApi = {
  getRoleNav: () => api.get<{ items: RoleNavItem[] }>('/config/role-nav'),
  putRoleNav: (items: RoleNavItem[]) => api.put<{ items: RoleNavItem[] }>('/config/role-nav', { items }),
  getMatchingFields: () => api.get<MatchingFieldsConfig>('/config/matching-fields'),
  putMatchingFields: (body: Partial<MatchingFieldsConfig>) => api.put<MatchingFieldsConfig>('/config/matching-fields', body),
  previewMatchingFields: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    const uid = (() => { try { const r = localStorage.getItem('reconsense_auth'); return r ? (JSON.parse(r) as { id?: string }).id : ''; } catch { return ''; } })()
    return fetch('/api/config/matching-fields/preview', { method: 'POST', body: form, headers: uid ? { 'x-user-id': uid } : {} })
      .then((r) => (r.ok ? r.json() : r.json().then((e) => Promise.reject(new Error((e as { error?: string }).error || 'Preview failed'))))) as Promise<{ headers: string[] }>
  },
  getTolerance: () => api.get<ToleranceConfig>('/config/tolerance'),
  putTolerance: (body: Partial<ToleranceConfig>) => api.put<ToleranceConfig>('/config/tolerance', body),
}
