/**
 * Tests for API client: request helper and getUserId behavior.
 * Uses mocks so no real network; behavior and contracts only.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { request, api } from './client'

describe('api client', () => {
  const originalFetch = globalThis.fetch
  const originalLocalStorage = globalThis.localStorage

  beforeEach(() => {
    globalThis.fetch = vi.fn()
    const store: Record<string, string> = {}
    globalThis.localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v },
      removeItem: (k: string) => { delete store[k] },
      clear: () => { Object.keys(store).forEach((k) => delete store[k]) },
      key: () => null,
      length: 0,
    } as Storage
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
    globalThis.localStorage = originalLocalStorage
    vi.restoreAllMocks()
  })

  describe('request', () => {
    it('sends GET to /api + path and returns JSON', async () => {
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: 1 }),
      })
      const out = await request('/lobs')
      expect(fetch).toHaveBeenCalledWith(
        '/api/lobs',
        expect.objectContaining({ method: 'GET', headers: expect.any(Object) })
      )
      expect(out).toEqual({ data: 1 })
    })

    it('includes x-user-id when auth is in localStorage', async () => {
      localStorage.setItem('reconsense_auth', JSON.stringify({ id: 'u1' }))
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: true, status: 204 })
      await request('/auth/me')
      const call = (fetch as ReturnType<typeof vi.fn>).mock.calls[0]
      expect(call[1].headers['x-user-id']).toBe('u1')
    })

    it('throws when response is not ok', async () => {
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: () => Promise.resolve({ error: 'Not authenticated' }),
      })
      await expect(request('/auth/me')).rejects.toThrow('Not authenticated')
    })

    it('returns undefined for 204', async () => {
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: true, status: 204 })
      const out = await request('/lobs/1', { method: 'DELETE' })
      expect(out).toBeUndefined()
    })
  })

  describe('api', () => {
    it('api.get calls request with GET', async () => {
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: true, status: 200, json: () => Promise.resolve({}) })
      await api.get('/lobs')
      expect(fetch).toHaveBeenCalledWith('/api/lobs', expect.objectContaining({ method: 'GET' }))
    })

    it('api.post sends JSON body', async () => {
      ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({ ok: true, status: 201, json: () => Promise.resolve({}) })
      await api.post('/auth/login', { email: 'a@b.com', password: 'p' })
      expect(fetch).toHaveBeenCalledWith(
        '/api/auth/login',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ email: 'a@b.com', password: 'p' }),
        })
      )
    })
  })
})
