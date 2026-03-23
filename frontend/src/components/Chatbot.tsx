import { useState } from 'react'

const SUGGESTIONS = [
  'Explain this exception',
  'What resolution types apply?',
  'How does the journey graph work?',
  'What is maker-checker?',
]

const MOCK_ANSWERS: Record<string, string> = {
  'Explain this exception': 'This exception shows an unmatched record between source and target. Use the journey graph to see which leg (Upstream, Sasai, Downstream) has the mismatch. You can propose a resolution (Match, Write-off, Adjustment, etc.) as a Maker; a Checker will approve or reject.',
  'What resolution types apply?': 'Resolution types: Match (link records), Write-off (accept unreconcilable), Adjustment (fee/timing), Reclassify (move to another batch), Graph-based match (link multiple records). Choose the one that fits the root cause.',
  'How does the journey graph work?': 'The journey shows Upstream → Sasai (hub) → Downstream. Green nodes/edges = matched; amber = exception/unmatched. It gives a full view of where the break is in the flow.',
  'What is maker-checker?': 'Maker proposes a resolution; Checker approves or rejects. This separation ensures no single person can close an exception without review, supporting compliance.',
}

export default function Chatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([])

  function send(msg: string) {
    if (!msg.trim()) return
    setMessages((prev) => [...prev, { role: 'user', text: msg }])
    const answer = MOCK_ANSWERS[msg] ?? 'I can help with exception types, resolution workflow, and the journey graph. Try one of the suggested questions or ask in your own words.'
    setMessages((prev) => [...prev, { role: 'assistant', text: answer }])
    setInput('')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-card-hover transition-all hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/30"
        aria-label={open ? 'Close chatbot' : 'Open AI assistant'}
      >
        {open ? (
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-30 w-[380px] max-w-[calc(100vw-3rem)] rounded-2xl border border-slate-border bg-white shadow-card-hover overflow-hidden flex flex-col max-h-[420px]">
          <div className="px-4 py-3 border-b border-slate-border bg-primary-light">
            <h3 className="font-semibold text-primary">AI Assistant</h3>
            <p className="text-xs text-neutral-muted">Ask about exceptions and resolution</p>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px]">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-sm text-neutral-muted">Try asking:</p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="block w-full rounded-xl border border-slate-border bg-slate-soft/50 px-3 py-2 text-left text-sm font-medium text-neutral-text hover:bg-primary-light hover:border-primary/20 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 text-sm ${m.role === 'user' ? 'ml-6 bg-primary-light text-neutral-text' : 'mr-6 bg-slate-soft text-neutral-text'}`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <form
            className="p-3 border-t border-slate-border flex gap-2"
            onSubmit={(e) => { e.preventDefault(); send(input) }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about exceptions…"
              className="input-modern flex-1 py-2 text-sm"
            />
            <button type="submit" className="btn-primary py-2">Send</button>
          </form>
        </div>
      )}
    </>
  )
}
