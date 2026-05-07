import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { User, Role } from '@/types'
import { tokenStorage } from '@/lib/apiClient'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean

  setUser: (user: User) => void
  clearAuth: () => void
  setLoading: (v: boolean) => void

  // Helpers rôle — correspond aux Role du backend Django
  isAdmin:    () => boolean
  isTeacher:  () => boolean
  isStudent:  () => boolean
  isDirector: () => boolean
  hasRole:    (role: Role) => boolean
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: user => set({ user, isAuthenticated: true, isLoading: false }),

      clearAuth: () => {
        tokenStorage.clear()
        set({ user: null, isAuthenticated: false, isLoading: false })
      },

      setLoading: isLoading => set({ isLoading }),

      hasRole:    role => get().user?.role === role,
      isAdmin:    () => get().user?.role === 'ADMIN',
      isTeacher:  () => get().user?.role === 'TEACHER',
      isStudent:  () => get().user?.role === 'STUDENT',
      isDirector: () => get().user?.role === 'DIRECTOR',
    }),
    { name: 'AuthStore' }
  )
)