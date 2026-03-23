import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { partnersApi, type PartnerRecord } from '../../api'

export default function Partners() {
  const [list, setList] = useState<PartnerRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    partnersApi.list().then((r) => setList(r.partners)).catch(() => setList([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-neutral-muted">Settings → Partners</p>
          <h1 className="text-2xl font-bold text-neutral-text">Partners</h1>
          <p className="text-sm text-neutral-muted mt-1">Configure partners: name, commission setup, and LOB attachment for ingestion.</p>
        </div>
        <Link
          to="/settings/partners/new"
          className="rounded-md bg-primary text-white font-medium py-2 px-4 hover:bg-primary/90"
        >
          Add partner
        </Link>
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
                  <th>Commission</th>
                  <th>Rules</th>
                  <th>LOB attachment</th>
                  <th>Ingestion types</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-neutral-muted">No partners. <Link to="/settings/partners/new" className="text-primary font-medium">Add partner</Link> to configure name, commission, LOBs, and ingestion types.</td>
                  </tr>
                ) : (
                  list.map((p) => (
                    <tr key={p.id}>
                      <td className="font-medium">{p.name}</td>
                      <td>{p.code || '—'}</td>
                      <td><span className="badge badge-muted">{p.commissionDirection === 'we_receive' ? 'We receive' : 'We pay'}</span></td>
                      <td className="text-sm">{p.commissionRules?.type === 'percent' ? `${p.commissionRules?.value ?? 0}%` : p.commissionRules?.type === 'fixed' ? `$${p.commissionRules?.value ?? 0}` : '—'}</td>
                      <td className="text-sm text-neutral-muted">{p.lobIds?.length ? p.lobIds.length + ' LOB(s)' : 'All'}</td>
                      <td className="text-sm text-neutral-muted">{p.ingestionMethods?.length ? p.ingestionMethods.map((m) => ({ email: 'Email', website_crawling: 'Web', sftp: 'SFTP', manual: 'Manual' }[m] || m)).join(', ') : 'Manual'}</td>
                      <td><Link to={`/settings/partners/${p.id}`} className="text-primary hover:underline">Edit</Link></td>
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
