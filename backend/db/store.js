/**
 * In-memory database for ReconSense. All entities keyed by id; tenant-scoped where applicable.
 */

const tenantId = 't1'

export const tenants = new Map([
  ['t1', { id: 't1', name: 'Acme Corp', createdAt: new Date().toISOString() }],
])

export const users = new Map([
  ['u1', { id: 'u1', email: 'admin@reconsense.com', displayName: 'Admin User', role: 'Admin', tenantId, lobIds: [], status: 'Active', tenantName: 'Acme Corp' }],
  ['u2', { id: 'u2', email: 'maker@reconsense.com', displayName: 'Jane Maker', role: 'Maker', tenantId, lobIds: ['lob-1', 'lob-2'], status: 'Active', tenantName: 'Acme Corp' }],
  ['u3', { id: 'u3', email: 'checker@reconsense.com', displayName: 'Bob Checker', role: 'Checker', tenantId, lobIds: [], status: 'Active', tenantName: 'Acme Corp' }],
  ['u4', { id: 'u4', email: 'viewer@reconsense.com', displayName: 'View Only', role: 'Viewer', tenantId, lobIds: [], status: 'Active', tenantName: 'Acme Corp' }],
  ['u5', { id: 'u5', email: 'cfo@reconsense.com', displayName: 'CFO User', role: 'CFO', tenantId, lobIds: [], status: 'Active', tenantName: 'Acme Corp' }],
])

export const lobs = new Map([
  ['lob-1', { id: 'lob-1', tenantId, name: 'Sasai Remittance Hub', code: 'SRH', reconLegs: 3, sideLabels: [{ key: 'upstream', label: 'Upstream' }, { key: 'sasai', label: 'Sasai' }, { key: 'downstream', label: 'Downstream' }] }],
  ['lob-2', { id: 'lob-2', tenantId, name: 'Sasai Remit B2C', code: 'SRB', reconLegs: 2, sideLabels: [{ key: 'source', label: 'Source' }, { key: 'target', label: 'Target' }] }],
  ['lob-3', { id: 'lob-3', tenantId, name: 'Ecocash Wallet', code: 'EW', reconLegs: 2, sideLabels: [{ key: 'source', label: 'Source' }, { key: 'target', label: 'Target' }] }],
])

export const partners = new Map([
  ['p1', { id: 'p1', tenantId, name: 'Partner A', code: 'PA', logoUrl: null, commissionDirection: 'we_receive', commissionRules: { type: 'percent', value: 5 }, lobIds: ['lob-1', 'lob-2'], ingestionMethods: ['manual', 'sftp'], ingestionConfig: { email: {}, sftp: { host: 'sftp.partner-a.com', path: '/reports' }, website_crawling: {}, manual: {} } }],
  ['p2', { id: 'p2', tenantId, name: 'Partner B', code: 'PB', logoUrl: null, commissionDirection: 'we_pay', commissionRules: { type: 'percent', value: 3 }, lobIds: ['lob-3'], ingestionMethods: ['manual', 'email'], ingestionConfig: { email: { address: 'reports@partner-b.com' }, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p3', { id: 'p3', tenantId, name: 'EcoBank Collect', code: 'EBC', logoUrl: null, commissionDirection: 'we_receive', commissionRules: { type: 'percent', value: 4 }, lobIds: ['lob-1'], ingestionMethods: ['manual', 'sftp'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p4', { id: 'p4', tenantId, name: 'SwiftSend Upstream', code: 'SSU', logoUrl: null, commissionDirection: 'we_receive', commissionRules: { type: 'percent', value: 5 }, lobIds: ['lob-1'], ingestionMethods: ['manual'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p5', { id: 'p5', tenantId, name: 'MoneyGram Source', code: 'MGS', logoUrl: null, commissionDirection: 'we_receive', commissionRules: { type: 'percent', value: 6 }, lobIds: ['lob-1'], ingestionMethods: ['manual', 'email'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p6', { id: 'p6', tenantId, name: 'Downstream B', code: 'DSB', logoUrl: null, commissionDirection: 'we_pay', commissionRules: { type: 'percent', value: 3 }, lobIds: ['lob-1', 'lob-3'], ingestionMethods: ['manual', 'email'], ingestionConfig: { email: { address: 'reports@partner-b.com' }, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p7', { id: 'p7', tenantId, name: 'CashOut Payout', code: 'COP', logoUrl: null, commissionDirection: 'we_pay', commissionRules: { type: 'percent', value: 2 }, lobIds: ['lob-1'], ingestionMethods: ['manual'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p8', { id: 'p8', tenantId, name: 'PayFast Downstream', code: 'PFD', logoUrl: null, commissionDirection: 'we_pay', commissionRules: { type: 'percent', value: 4 }, lobIds: ['lob-1'], ingestionMethods: ['manual', 'sftp'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p9', { id: 'p9', tenantId, name: 'RemitLy Target', code: 'RLT', logoUrl: null, commissionDirection: 'we_pay', commissionRules: { type: 'percent', value: 3 }, lobIds: ['lob-1'], ingestionMethods: ['manual'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
  ['p10', { id: 'p10', tenantId, name: 'WalletPay Out', code: 'WPO', logoUrl: null, commissionDirection: 'we_pay', commissionRules: { type: 'percent', value: 2 }, lobIds: ['lob-1'], ingestionMethods: ['manual', 'email'], ingestionConfig: { email: {}, sftp: {}, website_crawling: {}, manual: {} } }],
])

export const reconTypes = new Map([
  ['rt-1', { id: 'rt-1', tenantId, name: 'Remittance hub', code: 'REM-HUB', numberOfSides: 3, sideDefinitions: [{ key: 'upstream', label: 'Upstream' }, { key: 'sasai', label: 'Sasai' }, { key: 'downstream', label: 'Downstream' }] }],
  ['rt-2', { id: 'rt-2', tenantId, name: 'Billers 2-way', code: 'BIL2', numberOfSides: 2, sideDefinitions: [{ key: 'source', label: 'Source' }, { key: 'target', label: 'Target' }] }],
])

export const batches = new Map()
export const files = new Map()
export const transactions = new Map()
export const matches = new Map()
export const exceptions = new Map()
export const auditEvents = new Map()

// Progressive reconciliation: recon cycle (user-facing "recon job" per LOB + date) and recon runs
export const reconCycles = new Map()
export const reconRuns = new Map()

// Admin config (in-memory; replace with DB later)
const defaultRoleNav = [
  { to: '/cfo-dashboard', label: 'CFO Dashboard', roles: ['Admin', 'CFO'] },
  { to: '/', label: 'Control Tower', end: true, roles: null },
  { to: '/recon-jobs', label: 'Recon Jobs', roles: null },
  { to: '/exceptions', label: 'Exceptions', roles: null },
  { to: '/transactions', label: 'Transactions', roles: null },
  { to: '/approvals', label: 'Approvals', roles: null },
  { to: '/settlement', label: 'Settlement', roles: null },
  { to: '/reports', label: 'Reports', roles: null },
  { to: '/admin', label: 'Admin', roles: ['Admin'] },
]
export const adminConfig = {
  roleNav: [...defaultRoleNav],
  matchingFields: { referenceColumn: 'reference', amountColumn: 'amount', currencyColumn: 'currency', dateColumn: 'date' },
  tolerance: { amountTolerance: 0.01, dateToleranceDays: 0 },
}

/** Load admin config from persisted data (e.g. MongoDB). Called at startup when DB is used. */
export function loadAdminConfigFrom(data) {
  if (data.roleNav && Array.isArray(data.roleNav)) adminConfig.roleNav = data.roleNav
  if (data.matchingFields && typeof data.matchingFields === 'object') adminConfig.matchingFields = { ...adminConfig.matchingFields, ...data.matchingFields }
  if (data.tolerance && typeof data.tolerance === 'object') adminConfig.tolerance = { ...adminConfig.tolerance, ...data.tolerance }
}

let batchIdSeq = 1
let fileIdSeq = 1
let txnIdSeq = 1
let matchIdSeq = 1
let exceptionIdSeq = 1
let auditIdSeq = 1
let reconCycleIdSeq = 1
let reconRunIdSeq = 1

export function nextReconCycleId() {
  return `RC-${String(reconCycleIdSeq++).padStart(3, '0')}`
}
export function nextReconRunId() {
  return `RR-${String(reconRunIdSeq++).padStart(3, '0')}`
}

export function nextBatchId() {
  return `B-${String(batchIdSeq++).padStart(3, '0')}`
}
export function nextFileId() {
  return `f${fileIdSeq++}`
}
export function nextTxnId() {
  return `txn-${txnIdSeq++}`
}
export function nextMatchId() {
  return `m-${matchIdSeq++}`
}
export function nextExceptionId() {
  return `EX-${String(exceptionIdSeq++).padStart(3, '0')}`
}
export function nextAuditId() {
  return `audit-${auditIdSeq++}`
}

/** Seed one recon job (cycle) with 5 upstream + 5 downstream partners for flow visualization demo. */
function seedReconJobFlowDemo() {
  const demoCycleId = 'RC-DEMO'
  const demoDate = new Date().toISOString().slice(0, 10)
  if (reconCycles.has(demoCycleId)) return

  reconCycles.set(demoCycleId, {
    id: demoCycleId,
    tenantId: 't1',
    lobId: 'lob-1',
    reconTypeId: 'rt-1',
    businessDate: demoDate,
    status: 'in_progress',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })

  const upstreamPartnerIds = ['p1', 'p2', 'p3', 'p4', 'p5']
  const downstreamPartnerIds = ['p6', 'p7', 'p8', 'p9', 'p10']

  for (let i = 0; i < 5; i++) {
    const batchId = nextBatchId()
    batches.set(batchId, {
      id: batchId,
      tenantId: 't1',
      partnerId: upstreamPartnerIds[i],
      lobId: 'lob-1',
      reconTypeId: 'rt-1',
      reconCycleId: demoCycleId,
      state: 'ingested',
      matchCount: 0,
      exceptionCount: i === 1 ? 2 : 0,
      fileIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    const fileId = nextFileId()
    const batch = batches.get(batchId)
    batch.fileIds = [fileId]
    files.set(fileId, {
      id: fileId,
      tenantId: 't1',
      batchId: batchId,
      type: 'upstream',
      originalFilename: `upstream-${upstreamPartnerIds[i]}.csv`,
      rowCount: 100,
      status: 'processed',
      createdAt: new Date().toISOString(),
    })
  }

  for (let i = 0; i < 5; i++) {
    const batchId = nextBatchId()
    batches.set(batchId, {
      id: batchId,
      tenantId: 't1',
      partnerId: downstreamPartnerIds[i],
      lobId: 'lob-1',
      reconTypeId: 'rt-1',
      reconCycleId: demoCycleId,
      state: 'ingested',
      matchCount: 0,
      exceptionCount: i === 0 ? 1 : 0,
      fileIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    const fileId = nextFileId()
    const batch = batches.get(batchId)
    batch.fileIds = [fileId]
    files.set(fileId, {
      id: fileId,
      tenantId: 't1',
      batchId: batchId,
      type: 'downstream',
      originalFilename: `downstream-${downstreamPartnerIds[i]}.csv`,
      rowCount: 100,
      status: 'processed',
      createdAt: new Date().toISOString(),
    })
  }

  // Optional: a couple of open exceptions so the job looks "in progress" and edges stay pulsating
  const batchIds = [...batches.values()].filter((b) => b.reconCycleId === demoCycleId).map((b) => b.id)
  if (batchIds.length >= 2) {
    const ex1 = nextExceptionId()
    exceptions.set(ex1, {
      id: ex1,
      tenantId: 't1',
      reconCycleId: demoCycleId,
      batchId: batchIds[0],
      state: 'Open',
      severity: 'high',
      createdAt: new Date().toISOString(),
    })
    const ex2 = nextExceptionId()
    exceptions.set(ex2, {
      id: ex2,
      tenantId: 't1',
      reconCycleId: demoCycleId,
      batchId: batchIds[1],
      state: 'Open',
      severity: 'medium',
      createdAt: new Date().toISOString(),
    })
  }
}

seedReconJobFlowDemo()
