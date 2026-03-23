import { useState } from 'react'

type Mode = 'approve' | 'reject'

interface ApproveRejectModalProps {
  mode: Mode
  proposalSummary?: string
  onClose: () => void
  onConfirm: (comment?: string) => void
}

export default function ApproveRejectModal({
  mode,
  proposalSummary,
  onClose,
  onConfirm,
}: ApproveRejectModalProps) {
  const [comment, setComment] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onConfirm(mode === 'reject' ? comment : undefined)
    onClose()
  }

  const isReject = mode === 'reject'

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="ar-title">
      <div className="card shadow-card-hover max-w-md w-full p-6">
        <h2 id="ar-title" className="text-xl font-semibold text-neutral-text mb-4">
          {isReject ? 'Reject resolution?' : 'Approve resolution?'}
        </h2>
        {proposalSummary && (
          <p className="text-sm text-neutral-muted mb-4">{proposalSummary}</p>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">
          {isReject && (
            <div>
              <label className="block text-sm font-semibold text-neutral-text mb-1.5">Comment (optional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                className="input-modern resize-none"
                placeholder="Reason for rejection"
              />
            </div>
          )}
          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              className={isReject ? 'rounded-xl px-4 py-2.5 text-sm font-semibold text-white bg-error shadow-input hover:bg-error/90 transition-all active:scale-[0.98]' : 'btn-primary'}
            >
              {isReject ? 'Reject' : 'Approve'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
