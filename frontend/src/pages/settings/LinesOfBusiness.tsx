import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { lobsApi, type LOBRecord } from '../../api'

export default function LinesOfBusiness() {
  const [lobs, setLobs] = useState<LOBRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    lobsApi.list().then((r) => setLobs(r.lobs)).catch(() => setLobs([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-neutral-muted">Settings → Lines of business</p>
          <h1 className="text-2xl font-bold text-neutral-text">LOB configuration</h1>
          <p className="text-sm text-neutral-muted mt-1">Configure LOB name, recon legs, and side labels for ingestion and reconciliation.</p>
        </div>
        <Link
          to="/settings/lobs/new"
          className="rounded-md bg-primary text-white font-medium py-2 px-4 hover:bg-primary/90"
        >
          Add LOB
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-neutral-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-neutral-border">
              <th className="text-left px-4 py-2 font-medium">Name</th>
              <th className="text-left px-4 py-2 font-medium">Code</th>
              <th className="text-left px-4 py-2 font-medium">Recon legs</th>
              <th className="text-left px-4 py-2 font-medium">Side labels</th>
              <th className="text-left px-4 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-muted">Loading…</td>
              </tr>
            ) : lobs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-muted">
                  No LOBs yet. Add a LOB to get started.
                </td>
              </tr>
            ) : (
              lobs.map((lob) => (
                <tr key={lob.id} className="border-b border-neutral-border hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{lob.name}</td>
                  <td className="px-4 py-2">{lob.code || '—'}</td>
                  <td className="px-4 py-2">{lob.reconLegs ?? 2}-way</td>
                  <td className="px-4 py-2 text-neutral-muted">{lob.sideLabels?.map((s) => s.label).join(', ') || '—'}</td>
                  <td className="px-4 py-2">
                    <Link to={`/settings/lobs/${lob.id}`} className="text-primary hover:underline">Edit</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
