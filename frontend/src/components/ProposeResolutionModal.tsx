import { useState } from 'react'
import type { ResolutionType } from '../types'

const RESOLUTION_TYPES: ResolutionType[] = ['Match', 'Write-off', 'Adjustment', 'Reclassify', 'Graph-based match']

interface ProposeResolutionModalProps {
  onClose: () => void
  onPropose: (resolutionType: ResolutionType, comment: string) => void
}

export default function ProposeResolutionModal({
  onClose,
  onPropose,
}: ProposeResolutionModalProps) {
  const [resolutionType, setResolutionType] = useState<ResolutionType>('Match')
  const [comment, setComment] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onPropose(resolutionType, comment)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="propose-title">
      <div className="card shadow-card-hover max-w-md w-full p-6">
        <h2 id="propose-title" className="text-xl font-semibold text-neutral-text mb-5">Propose resolution</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Resolution type</label>
            <select
              value={resolutionType}
              onChange={(e) => setResolutionType(e.target.value as ResolutionType)}
              className="select-modern w-full"
              required
            >
              {RESOLUTION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Comment (recommended)</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="input-modern resize-none"
              placeholder="Reason or notes"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="submit" className="btn-primary">Propose</button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
