import { useId } from 'react'

interface FilterPillProps {
  label: string
  active: boolean
  onToggle: () => void
}

export default function FilterPill({ label, active, onToggle }: FilterPillProps) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className={`filter-pill ${active ? 'filter-pill-active' : 'filter-pill-inactive'}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={active}
        onChange={onToggle}
        className="sr-only"
        aria-label={`Filter by ${label}`}
      />
      {label}
    </label>
  )
}
