import { useState, useEffect } from 'react'
import { reconTypesApi } from '../../api'

interface ReconType {
  id: string
  name: string
  code: string
  numberOfSides: number
  sideDefinitions: Array<{ key: string; label: string }>
}

export default function ReconTypes() {
  const [list, setList] = useState<ReconType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reconTypesApi.list().then((r) => setList(r.reconTypes)).catch(() => setList([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-neutral-muted">Settings → Recon types</p>
          <h1 className="text-2xl font-bold text-neutral-text">Recon types</h1>
          <p className="text-sm text-neutral-muted mt-1">Define 2-way or 3-way reconciliation types and side labels.</p>
        </div>
      </div>

      {loading ? (
        <p className="text-neutral-muted">Loading…</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-wrap rounded-none border-0 shadow-none">
            <table className="w-full table-modern">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Code</th>
                  <th>Sides</th>
                  <th>Side labels</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-neutral-muted">No recon types. Use API to create.</td>
                  </tr>
                ) : (
                  list.map((rt) => (
                    <tr key={rt.id}>
                      <td className="font-medium">{rt.name}</td>
                      <td>{rt.code || '—'}</td>
                      <td>{rt.numberOfSides}</td>
                      <td className="text-sm text-neutral-muted">{rt.sideDefinitions?.map((s) => s.label).join(', ') || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
