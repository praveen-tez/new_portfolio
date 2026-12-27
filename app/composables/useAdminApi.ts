// The admin's fetch helper. Paths are relative to /api/admin. A 401 sends you to the login screen.
type Opts = Parameters<typeof $fetch>[1]

export interface AdminApi {
  <T = any>(path: string, opts?: Opts): Promise<T>
  /** Turn a failed call into { field: 'message', _form: 'general message' } for showing under the fields. */
  errors: (e: unknown) => Record<string, string>
}

export function useAdminApi(): AdminApi {
  const api = (async (path: string, opts?: Opts) => {
    try {
      return await $fetch('/api/admin' + path, opts as any)
    } catch (e: any) {
      const status = e?.statusCode ?? e?.response?.status
      if (status === 401 && !path.startsWith('/login')) {
        const next = import.meta.client ? location.pathname + location.search : '/admin/'
        await navigateTo('/admin/login/?next=' + encodeURIComponent(next))
      }
      throw e
    }
  }) as AdminApi
  api.errors = (e: unknown) => {
    const body = (e as any)?.data
    const out: Record<string, string> = {}
    const errs = body?.data?.errors as Record<string, string[]> | undefined
    if (errs) for (const [k, v] of Object.entries(errs)) out[k] = Array.isArray(v) ? String(v[0]) : String(v)
    out._form = body?.message || body?.statusMessage || (e as any)?.statusMessage || 'Something went wrong. Please try again.'
    return out
  }
  return api
}
