/** Base path for all API requests; use Vite proxy in dev so this works. */
const API_BASE = '/api'

/** Reads stored auth user id from localStorage (reconsense_auth). */
function getUserId(): string | null {
  try {
    const raw = localStorage.getItem('reconsense_auth')
    if (!raw) return null
    const u = JSON.parse(raw)
    return u?.id ?? null
  } catch {
    return null
  }
}

/** Request options: body is JSON-serialized, so we omit RequestInit.body to avoid type conflict */
type RequestOptions = Omit<RequestInit, 'body'> & { method?: string; body?: unknown }

/**
 * Low-level HTTP request helper. Sends JSON, attaches x-user-id if present, throws on !res.ok.
 * @returns Parsed JSON or undefined for 204
 */
export async function request<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', body, ...rest } = options
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...((rest.headers as Record<string, string>) || {}),
  }
  const uid = getUserId()
  if (uid) (headers as Record<string, string>)['x-user-id'] = uid
  const fetchBody: BodyInit | undefined = body !== undefined ? JSON.stringify(body) : undefined
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    method,
    headers,
    body: fetchBody,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error((err as { error?: string }).error || res.statusText)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: RequestOptions['body']) => request<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: RequestOptions['body']) => request<T>(path, { method: 'PUT', body }),
  patch: <T>(path: string, body?: RequestOptions['body']) => request<T>(path, { method: 'PATCH', body }),
  delete: (path: string) => request(path, { method: 'DELETE' }),
}
