export type Role = 'Admin' | 'Maker' | 'Checker' | 'Viewer' | 'CFO'

export interface User {
  id: string
  email: string
  displayName: string
  role: Role
  tenantId: string
  tenantName: string
  lobIds: string[]  // empty = all LOBs
  status: 'Active' | 'Inactive'
  lastSignIn?: string
}

export interface SideLabel {
  key: string
  label: string
}

export interface LOB {
  id: string
  name: string
  code: string
  /** Number of recon legs (2 or 3). */
  reconLegs?: 2 | 3
  /** Labels for each leg (previously side definitions in recon types). */
  sideLabels?: SideLabel[]
}

export interface AuthUser {
  id: string
  email: string
  displayName: string
  role: Role
  tenantId: string
  tenantName: string
}

export type BatchState = 'created' | 'ingested' | 'matching' | 'matched' | 'failed'

export interface ReconBatch {
  id: string
  partnerId: string
  partnerName: string
  lobId: string
  lobName: string
  state: BatchState
  createdAt: string
  updatedAt?: string
  matchCount: number
  exceptionCount: number
  fileIds: string[]
  errorReason?: string
}

export type ExceptionState =
  | 'Open'
  | 'Under investigation'
  | 'Resolution proposed'
  | 'Approved'
  | 'Rejected'
  | 'Closed'

export type ResolutionType = 'Match' | 'Write-off' | 'Adjustment' | 'Reclassify' | 'Graph-based match'

/** Exception category for display and filtering */
export type ExceptionType =
  | 'Amount mismatch'
  | 'Missing in target'
  | 'Missing in source'
  | 'Duplicate'
  | 'Timing difference'

export interface ExceptionRecord {
  id: string
  batchId: string
  batchName?: string
  exceptionType: ExceptionType
  partnerId?: string
  partnerName?: string
  state: ExceptionState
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
  /** 3-way recon: one record per side (Upstream, Sasai/hub, Downstream). When present, UI shows three record panels. */
  upstreamRecord?: Record<string, string>
  sasaiRecord?: Record<string, string>
  downstreamRecord?: Record<string, string>
  proposal?: {
    proposedBy: string
    proposedAt: string
    resolutionType: ResolutionType
    comment?: string
  }
  /** For journey graph: which legs are matched vs exception */
  journey?: { upstream: 'matched' | 'exception'; sasai: 'matched' | 'exception'; downstream: 'matched' | 'exception' }
}
