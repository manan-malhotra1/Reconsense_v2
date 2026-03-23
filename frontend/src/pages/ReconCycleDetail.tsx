import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { reconCyclesApi, type ReconCycle, type ReconCycleFlow } from '../api'
import ReconFlowGraph from '../components/ReconFlowGraph'

export default function ReconCycleDetail() {
  const { cycleId } = useParams<{ cycleId: string }>()
  const [cycle, setCycle] = useState<ReconCycle | null>(null)
  const [flow, setFlow] = useState<ReconCycleFlow | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!cycleId) {
      setLoading(false)
      return
    }
    setLoading(true)
    Promise.all([reconCyclesApi.get(cycleId), reconCyclesApi.getFlow(cycleId)])
      .then(([c, f]) => {
        setCycle(c)
        setFlow(f)
      })
      .catch(() => {
        setCycle(null)
        setFlow(null)
      })
      .finally(() => setLoading(false))
  }, [cycleId])

  async function handleRunMatching() {
    if (!cycleId) return
    try {
      await reconCyclesApi.runMatching(cycleId)
      const [updated, flowData] = await Promise.all([
        reconCyclesApi.get(cycleId),
        reconCyclesApi.getFlow(cycleId),
      ])
      setCycle(updated)
      setFlow(flowData)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Run matching failed')
    }
  }

  if (!cycleId) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Cycle ID missing.</p>
        <Link to="/recon-jobs" className="btn-secondary">← Back to Recon jobs</Link>
      </div>
    )
  }

  if (loading && !cycle) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Loading cycle…</p>
        <Link to="/recon-jobs" className="btn-secondary">← Back to Recon jobs</Link>
      </div>
    )
  }

  if (!cycle) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Recon cycle not found.</p>
        <Link to="/recon-jobs" className="btn-secondary">← Back to Recon jobs</Link>
      </div>
    )
  }

  const openExceptions = cycle.openExceptionCount ?? 0

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link to="/recon-jobs" className="btn-ghost text-sm">← Recon jobs</Link>
      </div>

      {flow && (
        <ReconFlowGraph
          flow={flow}
          cycle={cycle}
          onRunMatching={handleRunMatching}
        />
      )}

      {/* Progress breakdown - compact */}
      <div className="card overflow-hidden">
        <h2 className="text-section-title px-4 py-3 border-b border-slate-border">Progress breakdown</h2>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Upstream matched</p>
            <p className="mt-1 text-xl font-bold text-primary">{cycle.upstreamMatchedPct ?? 0}%</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Downstream matched</p>
            <p className="mt-1 text-xl font-bold text-primary">{cycle.downstreamMatchedPct ?? 0}%</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">End-to-end reconciled</p>
            <p className="mt-1 text-xl font-bold text-success">{cycle.endToEndPct ?? 0}%</p>
          </div>
        </div>
      </div>

      {cycle.lastRun && (
        <div className="card p-4">
          <h2 className="text-section-title mb-3">Last matching run</h2>
          <p className="text-sm text-neutral-muted">
            {new Date(cycle.lastRun.startedAt).toLocaleString()} — {cycle.lastRun.state} · {cycle.lastRun.matchCount} matches, {cycle.lastRun.exceptionCount} exceptions
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <Link to={`/exceptions?reconCycleId=${cycle.id}`} className="btn-secondary">
          View all exceptions ({openExceptions})
        </Link>
      </div>
    </div>
  )
}
