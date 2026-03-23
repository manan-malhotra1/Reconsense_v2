import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { filesApi, lobsApi, partnersApi } from '../api'

type SideOption = 'source' | 'target' | 'upstream' | 'sasai' | 'downstream'

export default function Ingestion() {
  const [partnerId, setPartnerId] = useState('')
  const [fileType, setFileType] = useState<SideOption>('source')
  const [lobId, setLobId] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [lobs, setLobs] = useState<Array<{ id: string; name: string; code: string }>>([])
  const [partners, setPartners] = useState<Array<{ id: string; name: string }>>([])

  useEffect(() => {
    lobsApi.list().then((r) => setLobs(r.lobs)).catch(() => setLobs([]))
    partnersApi.list().then((r) => setPartners(r.partners)).catch(() => setPartners([]))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) {
      setMessage({ type: 'error', text: 'Select a file' })
      return
    }
    setUploading(true)
    setMessage(null)
    try {
      const res = await filesApi.upload(file, {
        partnerId: partnerId || undefined,
        lobId: lobId || undefined,
        side: fileType,
      })
      setMessage({
        type: 'success',
        text: res.reconCycle
          ? `Uploaded: ${res.transactionsCreated} records. Recon job ${res.reconCycle.id} updated; check Recon Jobs for status.`
          : `Uploaded: ${res.transactionsCreated} records.`,
      })
      setFile(null)
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Upload failed' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Upload file</h1>
        <Link to="/recon-jobs" className="btn-secondary">← Recon Jobs</Link>
      </div>

      <div className="card p-6 max-w-2xl">
        <p className="text-sm text-neutral-muted mb-5">Upload status is visible on each recon job’s flow view.</p>
        {message && (
          <div className={`mb-4 rounded-xl px-4 py-2 text-sm ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Partner</label>
            <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} className="select-modern w-full">
              <option value="">Select partner</option>
              {partners.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Line of business</label>
            <select value={lobId} onChange={(e) => setLobId(e.target.value)} className="select-modern w-full">
              <option value="">No LOB (matching will not run automatically)</option>
              {lobs.map((lob) => (
                <option key={lob.id} value={lob.id}>{lob.name} ({lob.code})</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-neutral-muted">
              Select a LOB to create a recon job and run matching automatically. View progress in Recon Jobs.
            </p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Side</label>
            <select value={fileType} onChange={(e) => setFileType(e.target.value as SideOption)} className="select-modern w-full">
              <option value="source">Source (2-way)</option>
              <option value="target">Target (2-way)</option>
              <option value="upstream">Upstream (3-way)</option>
              <option value="sasai">Sasai / Hub (3-way)</option>
              <option value="downstream">Downstream (3-way)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">File (CSV)</label>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="input-modern file:mr-3 file:rounded-lg file:border-0 file:bg-primary-light file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="submit" className="btn-primary" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
