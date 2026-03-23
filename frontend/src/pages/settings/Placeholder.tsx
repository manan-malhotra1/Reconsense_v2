import { useLocation } from 'react-router-dom'

const labels: Record<string, string> = {
  'recon-types': 'Recon types',
  partners: 'Partners',
  rules: 'Matching rules',
  tolerance: 'Tolerance',
  audit: 'Audit',
}

export default function Placeholder() {
  const pathname = useLocation().pathname
  const segment = pathname.split('/').filter(Boolean).pop() ?? ''
  const label = labels[segment] ?? segment

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-muted">Settings → {label}</p>
      <h1 className="text-2xl font-bold text-neutral-text">{label}</h1>
      <p className="text-neutral-muted">Configuration for {label.toLowerCase()} will be implemented here.</p>
    </div>
  )
}
