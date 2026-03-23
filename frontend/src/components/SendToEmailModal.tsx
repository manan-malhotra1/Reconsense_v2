import { useState } from 'react'
import type { ExceptionRecord } from '../types'

interface SendToEmailModalProps {
  exception: ExceptionRecord
  onClose: () => void
  onSend: (to: string[], message: string) => void
}

export default function SendToEmailModal({ exception, onClose, onSend }: SendToEmailModalProps) {
  const [emails, setEmails] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const to = emails.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean)
    if (to.length === 0) {
      setError('Enter at least one email address.')
      return
    }
    const invalid = to.filter((e) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
    if (invalid.length > 0) {
      setError(`Invalid email(s): ${invalid.join(', ')}`)
      return
    }
    onSend(to, message)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="send-email-title">
      <div className="card shadow-card-hover max-w-md w-full p-6">
        <h2 id="send-email-title" className="text-xl font-semibold text-neutral-text mb-2">Send exception to email</h2>
        <p className="text-sm text-neutral-muted mb-4">
          Send summary of {exception.id} so recipients can respond.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-error-light border border-error/20 text-error text-sm px-4 py-2">{error}</div>
          )}
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Recipients (email)</label>
            <input
              type="text"
              value={emails}
              onChange={(e) => setEmails(e.target.value)}
              placeholder="email@example.com, other@example.com"
              className="input-modern"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1.5">Message (optional)</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="input-modern resize-none"
              placeholder="Brief context for the recipient"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="submit" className="btn-primary">Send</button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
