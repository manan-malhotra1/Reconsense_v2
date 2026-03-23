import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { Link } from 'react-router-dom'
import type { FlowNode, ReconCycle, ReconCycleFlow } from '../api'

type StageStatus = 'completed' | 'in_progress' | 'pending'

const PARTNER_PALETTE = [
  '#2563eb',
  '#7c3aed',
  '#059669',
  '#0891b2',
  '#dc2626',
  '#1d4ed8',
  '#b45309',
  '#be123c',
]

function partnerAccent(partnerId: string, index: number): string {
  const h = partnerId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return PARTNER_PALETTE[(h + index) % PARTNER_PALETTE.length]
}

function getStageStatuses(node: FlowNode): {
  ingest: StageStatus
  normalize: StageStatus
  match: StageStatus
} {
  const ingested = node.ingestionState === 'ingested'
  const reconciled = node.reconciliationState === 'reconciled'
  return {
    ingest: ingested ? 'completed' : 'in_progress',
    normalize: !ingested ? 'pending' : 'completed',
    match: !ingested ? 'pending' : reconciled ? 'completed' : 'in_progress',
  }
}

const STAGE_LABELS = {
  ingest: 'Ingest',
  normalize: 'Normalize',
  match: 'Match',
} as const

function stagePillClass(status: StageStatus): string {
  if (status === 'completed') return 'bg-emerald-100 text-emerald-800'
  if (status === 'in_progress') return 'bg-amber-100 text-amber-900'
  return 'bg-slate-100 text-slate-400'
}

function stageDotClass(status: StageStatus): string {
  if (status === 'completed') return 'bg-emerald-500'
  if (status === 'in_progress') return 'bg-amber-500 recon-stage-dot-pulse'
  return 'bg-slate-300'
}

function StagePills({ node }: { node: FlowNode }) {
  const s = getStageStatuses(node)
  const keys = ['ingest', 'normalize', 'match'] as const
  return (
    <div className="flex flex-wrap items-center justify-end gap-0.5 ml-auto shrink min-w-0">
      {keys.map((key, i) => (
        <Fragment key={key}>
          <span
            className={`inline-flex items-center gap-0.5 rounded px-1 py-px text-[9px] font-semibold uppercase tracking-wide whitespace-nowrap ${stagePillClass(
              s[key]
            )}`}
          >
            <span className={`inline-block h-[7px] w-[7px] shrink-0 rounded-full ${stageDotClass(s[key])}`} />
            {STAGE_LABELS[key]}
          </span>
          {i < keys.length - 1 && <span className="text-slate-300 text-[10px] mx-px">→</span>}
        </Fragment>
      ))}
    </div>
  )
}

function PartnerCard({
  node,
  side,
  index,
  onExceptionClick,
}: {
  node: FlowNode
  side: 'left' | 'right'
  index: number
  onExceptionClick?: (node: FlowNode) => void
}) {
  const accent = partnerAccent(node.partnerId, index)
  const short = node.name.slice(0, 2).toUpperCase()
  const typeLabel = side === 'left' ? 'Collection' : 'Payout'

  return (
    <div
      data-flow-card={side}
      className="group relative flex max-w-[380px] min-w-[280px] items-center gap-2 rounded-[14px] border border-slate-200 bg-white p-3 shadow-sm transition-shadow duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold tracking-wide text-white overflow-hidden"
        style={{ backgroundColor: accent }}
      >
        {node.logoUrl ? (
          <img src={node.logoUrl} alt="" className="h-full w-full object-contain" />
        ) : (
          short
        )}
      </div>
      <div className="flex min-w-0 max-w-[100px] flex-col gap-px">
        <div className="text-[11px] font-bold text-neutral-text truncate">{node.name}</div>
        <div className="text-[9px] font-medium uppercase tracking-wider text-neutral-muted">{typeLabel}</div>
      </div>
      <StagePills node={node} />
      {node.exceptionCount > 0 && (
        <button
          type="button"
          className="absolute -right-2 -top-2 z-[5] flex h-[22px] min-w-[22px] items-center justify-center rounded-full border-2 border-[#f5f6f7] bg-[#ef4444] px-1 text-[11px] font-bold text-white shadow-md transition-transform hover:scale-110"
          aria-label={`${node.exceptionCount} exceptions for ${node.name}`}
          onClick={(e) => {
            e.stopPropagation()
            onExceptionClick?.(node)
          }}
        >
          {node.exceptionCount > 99 ? '99+' : node.exceptionCount}
        </button>
      )}
    </div>
  )
}

function HubNode({
  centerLabel,
  progressPct,
  cycle,
}: {
  centerLabel: string
  progressPct: number
  cycle?: ReconCycle | null
}) {
  const r = 104
  const circumference = 2 * Math.PI * r
  const filled = Math.min(100, Math.max(0, progressPct)) / 100
  const filledLength = filled * circumference

  const totalTx = cycle?.transactionCount
  const matchCount = cycle?.matchCount

  return (
    <div className="recon-hub-glow relative flex h-[220px] w-[220px] shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#1e3a5f] to-[#2563eb] text-center text-white shadow-xl">
      <svg className="absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]" viewBox="0 0 264 264" aria-hidden>
        <circle cx="132" cy="132" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
        <circle
          cx="132"
          cy="132"
          r={r}
          fill="none"
          stroke="#86efac"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={`${filledLength} ${circumference}`}
          transform="rotate(-90 132 132)"
          className="transition-[stroke-dasharray] duration-1000 ease-out"
        />
      </svg>
      <div className="relative z-[1] px-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em]">{centerLabel}</p>
        <p className="mb-3 opacity-70 text-[9px] uppercase tracking-wider">Central repository</p>
        <div className="flex flex-col gap-1.5 text-[11px]">
          <div className="flex items-center justify-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-white/20 text-[9px]">Σ</span>
            <span className="font-bold">{totalTx != null ? totalTx.toLocaleString() : '—'}</span>
            <span className="font-medium opacity-80">Total txns</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-emerald-400/30 text-[9px]">◉</span>
            <span className="font-bold">{matchCount != null ? matchCount.toLocaleString() : '—'}</span>
            <span className="font-medium opacity-80">Matched</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-white/15 text-[9px]">✓</span>
            <span className="font-bold">{progressPct}%</span>
            <span className="font-medium opacity-80">Flow progress</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function FlowConnections({
  gridRef,
  layoutRevision,
}: {
  gridRef: RefObject<HTMLDivElement | null>
  layoutRevision: string
}) {
  const svgRef = useRef<SVGSVGElement>(null)

  const redraw = useCallback(() => {
    const svg = svgRef.current
    const grid = gridRef.current
    if (!svg || !grid) return

    const hub = grid.querySelector('.recon-hub-node')
    if (!hub) return

    while (svg.lastChild && svg.lastChild !== svg.firstChild) {
      svg.removeChild(svg.lastChild)
    }

    const gridRect = grid.getBoundingClientRect()
    const hubRect = hub.getBoundingClientRect()

    const relX = (x: number) => x - gridRect.left
    const relY = (y: number) => y - gridRect.top

    const pathNs = 'http://www.w3.org/2000/svg'

    const addPath = (x1: number, y1: number, x2: number, y2: number, id: string) => {
      const midX = (x1 + x2) / 2
      const d = `M ${x1},${y1} C ${midX},${y1} ${midX},${y2} ${x2},${y2}`
      const path = document.createElementNS(pathNs, 'path')
      path.setAttribute('d', d)
      path.setAttribute('id', id)
      path.setAttribute('fill', 'none')
      path.setAttribute('stroke', '#3b82f6')
      path.setAttribute('stroke-width', '2')
      path.setAttribute('stroke-dasharray', '8 4')
      path.setAttribute('stroke-opacity', '0.45')
      path.setAttribute('marker-end', 'url(#recon-flow-arrowhead)')
      path.setAttribute('class', 'recon-flow-dash')
      svg.appendChild(path)
    }

    grid.querySelectorAll('[data-flow-card="left"]').forEach((card, i) => {
      const cardRect = card.getBoundingClientRect()
      const x1 = relX(cardRect.right) + 2
      const y1 = relY(cardRect.top + cardRect.height / 2)
      const x2 = relX(hubRect.left)
      const y2 = relY(hubRect.top + hubRect.height / 2)
      addPath(x1, y1, x2, y2, `recon-path-up-${i}`)
    })

    grid.querySelectorAll('[data-flow-card="right"]').forEach((card, i) => {
      const cardRect = card.getBoundingClientRect()
      const x1 = relX(hubRect.right)
      const y1 = relY(hubRect.top + hubRect.height / 2)
      const x2 = relX(cardRect.left) - 2
      const y2 = relY(cardRect.top + cardRect.height / 2)
      addPath(x1, y1, x2, y2, `recon-path-down-${i}`)
    })
  }, [gridRef])

  useLayoutEffect(() => {
    redraw()
    const id = requestAnimationFrame(() => requestAnimationFrame(redraw))
    return () => cancelAnimationFrame(id)
  }, [redraw, layoutRevision])

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    let t: ReturnType<typeof setTimeout>
    const ro = new ResizeObserver(() => {
      clearTimeout(t)
      t = setTimeout(redraw, 80)
    })
    ro.observe(grid)
    window.addEventListener('resize', redraw)
    document.fonts?.ready?.then(() => {
      setTimeout(redraw, 50)
    })
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', redraw)
      clearTimeout(t)
    }
  }, [gridRef, redraw, layoutRevision])

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full max-md:hidden"
      aria-hidden
    >
      <defs>
        <marker id="recon-flow-arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#3b82f6" opacity="0.55" />
        </marker>
      </defs>
    </svg>
  )
}

export default function ReconFlowGraph({
  flow,
  cycle,
  onRunMatching,
}: {
  flow: ReconCycleFlow
  cycle?: ReconCycle | null
  onRunMatching?: () => void
}) {
  const centerLabel = flow.centerLabel ?? 'Sasai Remit'
  const collectionNodes = flow.collectionNodes ?? []
  const payoutNodes = flow.payoutNodes ?? []
  const progressPct = flow.progressPct ?? 0
  const openCount = flow.openExceptionCount ?? 0
  const gridRef = useRef<HTMLDivElement>(null)
  const [exceptionModal, setExceptionModal] = useState<FlowNode | null>(null)
  const [running, setRunning] = useState(false)
  const layoutRevision = [
    progressPct,
    ...collectionNodes.map(
      (n) => `${n.partnerId}:${n.ingestionState}:${n.reconciliationState}:${n.exceptionCount}`
    ),
    ...payoutNodes.map(
      (n) => `${n.partnerId}:${n.ingestionState}:${n.reconciliationState}:${n.exceptionCount}`
    ),
  ].join('|')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExceptionModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const exceptionsHref =
    cycle?.id != null
      ? `/exceptions?reconCycleId=${encodeURIComponent(cycle.id)}`
      : '/exceptions'

  if (collectionNodes.length === 0 && payoutNodes.length === 0) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-[#1e3a5f] to-[#2563eb] px-6 py-4 text-white shadow-[0_4px_20px_rgba(37,99,235,0.25)]">
          <h2 className="text-base font-bold tracking-tight">
            {cycle?.lobName ?? 'Recon'} · {cycle?.businessDate ?? ''}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            {onRunMatching && (
              <button
                type="button"
                onClick={async () => {
                  setRunning(true)
                  try {
                    await onRunMatching()
                  } finally {
                    setRunning(false)
                  }
                }}
                disabled={running}
                className="rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/30 transition-colors disabled:opacity-60"
              >
                {running ? 'Running…' : 'Run matching'}
              </button>
            )}
            <span className="text-[11px] font-medium uppercase tracking-wider opacity-85">Overall</span>
            <div className="h-2 w-[200px] max-w-[40vw] rounded bg-white/20">
              <div
                className="h-full rounded bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-sm font-bold">{progressPct}%</span>
            <Link
              to={exceptionsHref}
              className="flex items-center gap-2 rounded-[10px] border border-red-400/30 bg-red-500/15 px-4 py-2 text-white no-underline hover:bg-red-500/25 transition-colors"
            >
              <span className="text-2xl font-extrabold text-red-200">{openCount}</span>
              <span className="text-[10px] font-medium uppercase leading-tight opacity-90">
                Open
                <br />
                exceptions
              </span>
            </Link>
          </div>
        </header>
        <div className="flex flex-col items-center justify-center gap-4 px-6 py-12">
          <div className="recon-hub-node">
            <HubNode centerLabel={centerLabel} progressPct={progressPct} cycle={cycle} />
          </div>
          <p className="text-sm text-neutral-muted">No collection or payout partners in this cycle.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#f5f6f7] shadow-card">
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-[#1e3a5f] to-[#2563eb] px-6 py-4 text-white shadow-[0_4px_20px_rgba(37,99,235,0.25)]">
        <div className="flex flex-wrap items-center gap-6">
          <h2 className="text-base font-bold tracking-tight">
            {cycle?.lobName ?? 'Recon'} · {cycle?.businessDate ?? ''}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider opacity-85">Overall data flow</span>
            <div className="h-2 w-[200px] max-w-[40vw] rounded bg-white/20">
              <div
                className="h-full rounded bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-sm font-bold">{progressPct}%</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {onRunMatching && (
            <button
              type="button"
              onClick={async () => {
                setRunning(true)
                try {
                  await onRunMatching()
                } finally {
                  setRunning(false)
                }
              }}
              disabled={running}
              className="rounded-lg bg-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/30 transition-colors disabled:opacity-60"
            >
              {running ? 'Running…' : 'Run matching'}
            </button>
          )}
          <Link
            to={exceptionsHref}
            className="flex items-center gap-2 rounded-[10px] border border-red-400/30 bg-red-500/15 px-4 py-2 text-white no-underline hover:bg-red-500/25 transition-colors"
          >
            <span className="text-2xl font-extrabold text-red-200">{openCount}</span>
            <span className="text-[10px] font-medium uppercase leading-tight opacity-90">
              Open
              <br />
              exceptions
            </span>
          </Link>
        </div>
      </header>

      <div className="relative px-4 py-8 md:py-10">
        <div
          ref={gridRef}
          className="relative grid w-full max-w-[1400px] mx-auto grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-0 md:px-4"
        >
          <FlowConnections gridRef={gridRef} layoutRevision={layoutRevision} />

          <section className="relative z-[2] flex flex-col items-stretch gap-4 md:items-end">
            {collectionNodes.map((node, i) => (
              <PartnerCard
                key={node.partnerId}
                node={node}
                side="left"
                index={i}
                onExceptionClick={(n) => setExceptionModal(n)}
              />
            ))}
          </section>

          <section className="relative z-[3] flex justify-center px-4 py-2">
            <div className="recon-hub-node">
              <HubNode centerLabel={centerLabel} progressPct={progressPct} cycle={cycle} />
            </div>
          </section>

          <section className="relative z-[2] flex flex-col items-stretch gap-4 md:items-start">
            {payoutNodes.map((node, i) => (
              <PartnerCard
                key={node.partnerId}
                node={node}
                side="right"
                index={i}
                onExceptionClick={(n) => setExceptionModal(n)}
              />
            ))}
          </section>
        </div>

        <div className="pointer-events-none absolute bottom-3 right-3 z-20 md:pointer-events-auto">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-[11px] shadow-md">
            <p className="mb-2 font-bold text-neutral-text">Status legend</p>
            <ul className="flex flex-col gap-1.5 text-neutral-muted font-medium">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
                Completed
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500 recon-stage-dot-pulse" />
                In progress
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-300" />
                Pending
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
                Exceptions (badge on card)
              </li>
            </ul>
          </div>
        </div>
      </div>

      {exceptionModal && (
        <div
          className="recon-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recon-exception-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExceptionModal(null)
          }}
        >
          <div className="recon-modal-panel max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h3 id="recon-exception-modal-title" className="text-lg font-bold text-neutral-text">
                Exceptions · {exceptionModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setExceptionModal(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-neutral-muted transition-colors hover:border-red-500 hover:bg-red-50 hover:text-red-600"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <p className="mt-3 text-sm text-neutral-muted">
              This partner has{' '}
              <strong className="text-neutral-text">{exceptionModal.exceptionCount}</strong> open exception
              {exceptionModal.exceptionCount === 1 ? '' : 's'} in this cycle.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link to={exceptionsHref} className="btn-primary text-sm">
                View in exception queue
              </Link>
              <button type="button" onClick={() => setExceptionModal(null)} className="btn-secondary text-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
