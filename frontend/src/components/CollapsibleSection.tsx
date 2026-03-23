import { useState } from 'react'

interface CollapsibleSectionProps {
  title: string
  summary: string
  defaultExpanded?: boolean
  children: React.ReactNode
}

export default function CollapsibleSection({
  title,
  summary,
  defaultExpanded = true,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultExpanded)

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-soft/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary/20 rounded-t-xl"
        aria-expanded={open}
      >
        <span className="text-lg font-semibold text-neutral-text">{title}</span>
        <span className="text-sm text-neutral-muted font-normal truncate">{!open ? summary : null}</span>
        <span className="flex-shrink-0 text-neutral-muted transition-transform duration-200" aria-hidden style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)' }}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="border-t border-slate-border/80">
          {children}
        </div>
      )}
    </div>
  )
}
