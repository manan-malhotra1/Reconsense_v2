import { Link } from 'react-router-dom'
import Dashboard from './Dashboard'

/** Control Tower is the operational entry point; reuses Dashboard content. */
export default function ControlTower() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Control Tower</h1>
        <div className="flex gap-2">
          <Link to="/recon-jobs" className="btn-primary text-sm">View Recon Jobs</Link>
          <Link to="/exceptions" className="btn-secondary text-sm">View Exceptions</Link>
        </div>
      </div>
      <Dashboard hideTitle />
    </div>
  )
}
