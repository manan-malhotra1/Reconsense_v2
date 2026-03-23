import type { ExceptionRecord } from '../types'

interface JourneyGraphProps {
  exception: ExceptionRecord
  /** Side labels; default Upstream, Sasai, Downstream */
  labels?: { upstream: string; sasai: string; downstream: string }
}

/** SVG connector: horizontal line from left to right that meets nodes, with arrow at end. */
function ConnectorLine({
  status,
  markerId,
  className = '',
}: {
  status: 'matched' | 'exception'
  markerId: string
  className?: string
}) {
  const isException = status === 'exception'
  const strokeColor = status === 'matched' ? 'rgb(22, 163, 74)' : 'rgb(234, 179, 8)'
  const strokeDasharray = status === 'exception' ? '4 3' : 'none'

  return (
    <div className={`flex-1 min-w-[28px] flex items-center justify-center self-stretch ${className}`} aria-hidden>
      <svg
        className="w-full h-6 block"
        viewBox="0 0 100 24"
        preserveAspectRatio="none"
      >
        <defs>
          <marker
            id={markerId}
            markerWidth="10"
            markerHeight="8"
            refX="9"
            refY="4"
            orient="auto"
          >
            <polygon
              points="0 0, 10 4, 0 8"
              fill={strokeColor}
            />
          </marker>
        </defs>
        <line
          x1="0"
          y1="12"
          x2="100"
          y2="12"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeDasharray={strokeDasharray}
          strokeLinecap="butt"
          markerEnd={`url(#${markerId})`}
          className={isException ? 'journey-edge-pulse' : ''}
        />
      </svg>
    </div>
  )
}

export default function JourneyGraph({
  exception,
  labels = { upstream: 'Upstream', sasai: 'Sasai', downstream: 'Downstream' },
}: JourneyGraphProps) {
  const journey = exception.journey ?? {
    upstream: 'exception',
    sasai: 'exception',
    downstream: 'exception',
  }

  const nodeClass = (status: 'matched' | 'exception') =>
    status === 'matched'
      ? 'bg-success-light text-success border-success/30 font-semibold'
      : 'bg-warning-light text-warning border-warning/40 font-semibold'

  const centerIsException = journey.sasai === 'exception'

  return (
    <div className="card overflow-hidden">
      <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Journey</h2>
      <div className="p-5">
        <div className="flex items-stretch gap-0">
          {/* Left node: Upstream */}
          <div
            className={`flex-1 min-w-[72px] rounded-xl border-2 px-4 py-3 text-center text-sm flex items-center justify-center shrink-0 ${nodeClass(journey.upstream)}`}
          >
            {labels.upstream}
          </div>

          {/* Connector 1: line meets center node on the left */}
          <ConnectorLine status={journey.upstream} markerId="journey-arrow-left" />

          {/* Center node: Sasai (internal transaction repo) – pulse when exception */}
          <div
            className={`flex-1 min-w-[72px] rounded-xl border-2 px-4 py-3 text-center text-sm flex items-center justify-center shrink-0 ${nodeClass(journey.sasai)} ${centerIsException ? 'journey-node-pulse' : ''}`}
          >
            {labels.sasai}
          </div>

          {/* Connector 2: line meets center node on the right */}
          <ConnectorLine status={journey.downstream} markerId="journey-arrow-right" />

          {/* Right node: Downstream */}
          <div
            className={`flex-1 min-w-[72px] rounded-xl border-2 px-4 py-3 text-center text-sm flex items-center justify-center shrink-0 ${nodeClass(journey.downstream)}`}
          >
            {labels.downstream}
          </div>
        </div>
        <p className="mt-3 text-xs text-neutral-muted text-center">
          Green = matched · Amber = exception / unmatched · Pulsating = center repo (Sasai) or edge in exception
        </p>
      </div>
    </div>
  )
}
