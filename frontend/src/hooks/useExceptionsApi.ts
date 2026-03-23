import { useState, useEffect, useCallback } from 'react'
import { exceptionsApi, type ExceptionRecord } from '../api'
import { useExceptions } from '../context/ExceptionsContext'
import type { ExceptionRecord as TypesExceptionRecord } from '../types'

export function useExceptionsApi(batchId?: string, reconCycleId?: string) {
  const ctx = useExceptions()
  const [exceptions, setExceptionsState] = useState<ExceptionRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [useApi, setUseApi] = useState(true)

  const refetch = useCallback(() => {
    setLoading(true)
    const params = batchId ? { batchId } : reconCycleId ? { reconCycleId } : {}
    exceptionsApi
      .list(params)
      .then((r) => {
        setExceptionsState(r.exceptions)
        setUseApi(true)
      })
      .catch(() => {
        setUseApi(false)
        const list = batchId
          ? ctx.exceptions.filter((e) => e.batchId === batchId)
          : reconCycleId
            ? ctx.exceptions.filter((e) => (e as ExceptionRecord & { reconCycleId?: string }).reconCycleId === reconCycleId)
            : ctx.exceptions
        setExceptionsState(list as ExceptionRecord[])
      })
      .finally(() => setLoading(false))
  }, [batchId, reconCycleId])

  useEffect(() => {
    refetch()
  }, [refetch])

  const setException = useCallback(
    async (id: string, updates: Partial<ExceptionRecord>) => {
      if (useApi) {
        try {
          await exceptionsApi.update(id, updates)
          refetch()
        } catch {
          ctx.setException(id, updates as Partial<TypesExceptionRecord>)
          setExceptionsState((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)))
        }
      } else {
        ctx.setException(id, updates as Partial<TypesExceptionRecord>)
        setExceptionsState((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)))
      }
    },
    [useApi, refetch, ctx]
  )

  const getException = useCallback(
    (id: string) => exceptions.find((e) => e.id === id) ?? ctx.getException(id),
    [exceptions, ctx]
  )

  return { exceptions, setException, getException, loading, refetch }
}
