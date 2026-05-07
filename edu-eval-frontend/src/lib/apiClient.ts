import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { toast } from 'sonner'
import type { JWTTokens, ApiError } from '@/types'


// BASE_URL = http://localhost:8000/api  (proxy Vite vers Django)
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

// ─── Stockage JWT (sessionStorage RGPD) ──────────────────────────────────────
const ACCESS_KEY  = 'edueval_access'
const REFRESH_KEY = 'edueval_refresh'

export const tokenStorage = {
  getAccess:  () => sessionStorage.getItem(ACCESS_KEY),
  getRefresh: () => sessionStorage.getItem(REFRESH_KEY),
  set: (t: JWTTokens) => {
    sessionStorage.setItem(ACCESS_KEY, t.access)
    sessionStorage.setItem(REFRESH_KEY, t.refresh)
  },
  clear: () => {
    sessionStorage.removeItem(ACCESS_KEY)
    sessionStorage.removeItem(REFRESH_KEY)
  },
}

// ─── Intercepteur REQUEST — Bearer token ─────────────────────────────────────
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccess()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Refresh lock ─────────────────────────────────────────────────────────────
let isRefreshing = false
let failedQueue: { resolve: (t: string) => void; reject: (e: unknown) => void }[] = []

function processQueue(err: unknown, token: string | null = null) {
  failedQueue.forEach(p => (err ? p.reject(err) : p.resolve(token!)))
  failedQueue = []
}

// ─── Intercepteur RESPONSE — refresh automatique ──────────────────────────────
apiClient.interceptors.response.use(
  r => r,
  async (error: AxiosError<ApiError>) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !original._retry) {
      const refresh = tokenStorage.getRefresh()
      if (!refresh) { tokenStorage.clear(); window.location.href = '/login'; return Promise.reject(error) }

      if (isRefreshing) {
        return new Promise((resolve, reject) => failedQueue.push({ resolve, reject }))
          .then(token => {
            original.headers.Authorization = `Bearer ${token}`
            return apiClient(original)
          })
      }

      original._retry = true
      isRefreshing = true

      try {
        // Django SimpleJWT → POST /api/auth/refresh/
        const { data } = await axios.post<JWTTokens>(`${BASE_URL}/auth/refresh/`, { refresh })
        tokenStorage.set(data)
        processQueue(null, data.access)
        original.headers.Authorization = `Bearer ${data.access}`
        return apiClient(original)
      } catch (e) {
        processQueue(e, null)
        tokenStorage.clear()
        window.location.href = '/login'
        return Promise.reject(e)
      } finally {
        isRefreshing = false
      }
    }

    // Afficher l'erreur DRF (detail ou message de validation)
    if (error.response?.status !== 401) {
      const data = error.response?.data
      const msg = data?.detail ?? Object.values(data ?? {})[0]
      if (msg) toast.error(Array.isArray(msg) ? msg[0] : String(msg))
    }

    return Promise.reject(error)
  }
)

export default apiClient