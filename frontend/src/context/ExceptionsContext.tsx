import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { ExceptionRecord } from '../types'
import { MOCK_EXCEPTIONS } from '../data/mockData'

interface ExceptionsContextValue {
  exceptions: ExceptionRecord[]
  setException: (id: string, updates: Partial<ExceptionRecord>) => void
  getException: (id: string) => ExceptionRecord | undefined
}

const ExceptionsContext = createContext<ExceptionsContextValue | null>(null)

export function ExceptionsProvider({ children }: { children: ReactNode }) {
  const [exceptions, setExceptions] = useState<ExceptionRecord[]>(MOCK_EXCEPTIONS)

  const setException = useCallback((id: string, updates: Partial<ExceptionRecord>) => {
    setExceptions((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e))
    )
  }, [])

  const getException = useCallback(
    (id: string) => exceptions.find((e) => e.id === id),
    [exceptions]
  )

  return (
    <ExceptionsContext.Provider value={{ exceptions, setException, getException }}>
      {children}
    </ExceptionsContext.Provider>
  )
}

export function useExceptions() {
  const ctx = useContext(ExceptionsContext)
  if (!ctx) throw new Error('useExceptions must be used within ExceptionsProvider')
  return ctx
}
