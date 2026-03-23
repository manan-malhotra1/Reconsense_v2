import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useExceptions } from '../context/ExceptionsContext'
import { exceptionsApi, type ExceptionRecord } from '../api'
import type { ExceptionRecord as TypesExceptionRecord, ResolutionType } from '../types'
import ProposeResolutionModal from '../components/ProposeResolutionModal'
import ApproveRejectModal from '../components/ApproveRejectModal'
import JourneyGraph from '../components/JourneyGraph'
import SendToEmailModal from '../components/SendToEmailModal'

const stateBadgeClass: Record<string, string> = {
  Open: 'badge badge-muted',
  'Under investigation': 'badge badge-primary',
  'Resolution proposed': 'badge badge-warning',
  Approved: 'badge badge-success',
  Rejected: 'badge badge-error',
  Closed: 'badge badge-muted',
}

export default function ExceptionDetail() {
  const { batchId, exceptionId } = useParams<{ batchId?: string; exceptionId: string }>()
  const { user } = useAuth()
  const ctx = useExceptions()
  const [exception, setExceptionState] = useState<ExceptionRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [showPropose, setShowPropose] = useState(false)
  const [showApprove, setShowApprove] = useState(false)
  const [showReject, setShowReject] = useState(false)
  const [showSendEmail, setShowSendEmail] = useState(false)

  useEffect(() => {
    if (!exceptionId) {
      setLoading(false)
      return
    }
    setLoading(true)
    exceptionsApi
      .get(exceptionId)
      .then(setExceptionState)
      .catch(() => setExceptionState(ctx.getException(exceptionId) as ExceptionRecord | null))
      .finally(() => setLoading(false))
  }, [exceptionId, ctx])

  const setException = useCallback(
    async (id: string, updates: Partial<ExceptionRecord>) => {
      try {
        const updated = await exceptionsApi.update(id, updates)
        setExceptionState(updated)
      } catch {
        ctx.setException(id, updates as Partial<TypesExceptionRecord>)
        setExceptionState((prev: ExceptionRecord | null) => (prev?.id === id ? { ...prev, ...updates } : prev))
      }
    },
    [ctx]
  )

  if (loading && !exception) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Loading…</p>
        <Link to={batchId ? `/recon-jobs/${batchId}/exceptions` : '/exceptions'} className="text-primary hover:underline">← Back to Exceptions</Link>
      </div>
    )
  }

  if (!exception) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Exception not found.</p>
        <Link to={batchId ? `/recon-jobs/${batchId}/exceptions` : '/exceptions'} className="text-primary hover:underline">← Back to Exceptions</Link>
      </div>
    )
  }

  const exc = exception
  const isMaker = user?.role === 'Maker'
  const isChecker = user?.role === 'Checker'
  const canPropose = isMaker && ['Open', 'Under investigation', 'Rejected'].includes(exc.state)
  const canApproveReject = isChecker && exc.state === 'Resolution proposed'
  const canClose = exc.state === 'Approved'
  const canStartInvestigation = ['Open'].includes(exc.state)

  function handlePropose(resolutionType: ResolutionType, comment: string) {
    setException(exc.id, {
      state: 'Resolution proposed',
      proposal: {
        proposedBy: user?.displayName ?? 'User',
        proposedAt: new Date().toISOString(),
        resolutionType,
        comment: comment || undefined,
      },
    })
  }

  function handleApprove() {
    setException(exc.id, { state: 'Approved' })
  }

  function handleReject(comment?: string) {
    setException(exc.id, {
      state: 'Rejected',
      proposal: exc.proposal ? { ...exc.proposal, comment } : undefined,
    })
  }

  function handleClose() {
    setException(exc.id, { state: 'Closed' })
  }

  function handleStartInvestigation() {
    setException(exc.id, {
      state: 'Under investigation',
      assignedToId: user?.id,
      assignedToName: user?.displayName,
    })
  }

  function handleSendEmail(to: string[], message: string) {
    console.log('Send exception to', to, message)
    alert(`Simulated: Exception ${exc.id} sent to ${to.join(', ')}. Backend would send email.`)
  }

  const basePath = batchId ? `/recon-jobs/${batchId}/exceptions` : '/exceptions'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-neutral-muted">
        <Link to="/" className="text-primary hover:underline">Dashboard</Link>
        <span>/</span>
        <Link to="/recon-jobs" className="text-primary hover:underline">Recon Jobs</Link>
        <span>/</span>
        <Link to={basePath} className="text-primary hover:underline">Exceptions</Link>
        <span>/</span>
        <span className="text-neutral-text">{exc.id}</span>
      </div>

      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-text">{exc.id}</h1>
          <p className="text-neutral-muted mt-1">
            <span className="badge badge-muted mr-2">{exc.exceptionType}</span>
            {exc.batchName ?? exc.batchId}
            {exc.assignedToName && ` · Assigned to ${exc.assignedToName}`}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={stateBadgeClass[exc.state] ?? 'badge badge-muted'}>{exc.state}</span>
          <button type="button" onClick={() => setShowSendEmail(true)} className="btn-secondary text-sm py-2">
            Send to email
          </button>
          {canStartInvestigation && (
            <button type="button" onClick={handleStartInvestigation} className="btn-primary">
              Start investigation
            </button>
          )}
          {canPropose && (
            <button type="button" onClick={() => setShowPropose(true)} className="btn-primary">
              Propose resolution
            </button>
          )}
          {canApproveReject && (
            <>
              <button type="button" onClick={() => setShowApprove(true)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-success shadow-input hover:bg-success/90 transition-all active:scale-[0.98]">
                Approve
              </button>
              <button type="button" onClick={() => setShowReject(true)} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-error shadow-input hover:bg-error/90 transition-all active:scale-[0.98]">
                Reject
              </button>
            </>
          )}
          {canClose && (
            <button type="button" onClick={handleClose} className="btn-secondary">
              Close exception
            </button>
          )}
        </div>
      </div>

      {exc.journey && (
        <JourneyGraph exception={exc as TypesExceptionRecord} />
      )}

      {exc.journey ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'Upstream record', data: exc.upstreamRecord, fallback: exc.sourceRef },
            { title: 'Sasai (hub) record', data: exc.sasaiRecord, fallback: '—' },
            { title: 'Downstream record', data: exc.downstreamRecord, fallback: exc.targetRef === '—' ? 'No data' : exc.targetRef },
          ].map(({ title, data, fallback }) => (
            <div key={title} className="card overflow-hidden">
              <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">{title}</h2>
              <dl className="px-5 py-4 space-y-2 text-sm">
                {data && Object.keys(data).length > 0 ? (
                  Object.entries(data).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-neutral-muted">{k}</dt>
                      <dd className="font-medium text-neutral-text">{String(v)}</dd>
                    </div>
                  ))
                ) : (
                  <p className="text-neutral-muted">{fallback}</p>
                )}
              </dl>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card overflow-hidden">
            <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Source record</h2>
            <dl className="px-5 py-4 space-y-2 text-sm">
              {exc.sourceRecord && Object.keys(exc.sourceRecord).length > 0 ? (
                Object.entries(exc.sourceRecord).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-neutral-muted">{k}</dt>
                    <dd className="font-medium text-neutral-text">{String(v)}</dd>
                  </div>
                ))
              ) : (
                <p className="text-neutral-muted">Reference: {exc.sourceRef} · Amount: {exc.amount} {exc.currency}</p>
              )}
            </dl>
          </div>
          <div className="card overflow-hidden">
            <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Target record</h2>
            <dl className="px-5 py-4 space-y-2 text-sm">
              {exc.targetRecord && Object.keys(exc.targetRecord).length > 0 ? (
                Object.entries(exc.targetRecord).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4">
                    <dt className="text-neutral-muted">{k}</dt>
                    <dd className="font-medium text-neutral-text">{String(v)}</dd>
                  </div>
                ))
              ) : (
                <p className="text-neutral-muted">{exc.targetRef === '—' ? 'No target' : exc.targetRef}</p>
              )}
            </dl>
          </div>
        </div>
      )}

      {exc.proposal && (
        <div className="card overflow-hidden">
          <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Proposal</h2>
          <div className="px-5 py-4 text-sm space-y-1">
            <p><span className="text-neutral-muted">Proposed by:</span> {exc.proposal.proposedBy}</p>
            <p><span className="text-neutral-muted">Date:</span> {new Date(exc.proposal.proposedAt).toLocaleString()}</p>
            <p><span className="text-neutral-muted">Resolution type:</span> {exc.proposal.resolutionType}</p>
            {exc.proposal.comment && (
              <p><span className="text-neutral-muted">Comment:</span> {exc.proposal.comment}</p>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link to={basePath} className="btn-secondary">
          ← Back to Exceptions
        </Link>
      </div>

      {showPropose && (
        <ProposeResolutionModal
          onClose={() => setShowPropose(false)}
          onPropose={handlePropose}
        />
      )}
      {showApprove && (
        <ApproveRejectModal
          mode="approve"
          proposalSummary={exc.proposal ? `${exc.proposal.resolutionType}${exc.proposal.comment ? `: ${exc.proposal.comment}` : ''}` : undefined}
          onClose={() => setShowApprove(false)}
          onConfirm={handleApprove}
        />
      )}
      {showReject && (
        <ApproveRejectModal
          mode="reject"
          onClose={() => setShowReject(false)}
          onConfirm={handleReject}
        />
      )}
      {showSendEmail && (
        <SendToEmailModal
          exception={exc as TypesExceptionRecord}
          onClose={() => setShowSendEmail(false)}
          onSend={handleSendEmail}
        />
      )}
    </div>
  )
}
