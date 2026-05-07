import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { login, logout, getMe } from '@/services/authService'
import type { LoginPayload } from '@/types'

// Destinations après login selon le rôle Django
const ROLE_ROUTES: Record<string, string> = {
  ADMIN:    '/admin/dashboard',
  DIRECTOR: '/director/dashboard',
  TEACHER:  '/teacher/profile',
  STUDENT:  '/student/courses',
}

// ── Récupère l'utilisateur courant (utilisé au bootstrap) ────────
import { useEffect } from 'react'

export function useMe() {
  const { setUser, clearAuth } = useAuthStore()

  const query = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    retry: false,
    staleTime: 5 * 60_000,
  })

  // Gestion du succès (mise à jour du store)
  useEffect(() => {
    if (query.data) {
      setUser(query.data)
    }
  }, [query.data, setUser])

  // Gestion de l'erreur (remplace onError)
  useEffect(() => {
    if (query.isError) {
      clearAuth()
    }
  }, [query.isError, clearAuth])

  return query
}


// ── Login (step unique — backend retourne JWT + user) ─────────────
export function useLogin() {
  const { setUser } = useAuthStore()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: data => {
      setUser(data.user)
      const route = ROLE_ROUTES[data.user.role] ?? '/admin/dashboard'
      navigate(route)
      toast.success(`Bienvenue, ${data.user.email} !`)
    },
    onError: () => toast.error('Email ou mot de passe incorrect.'),
  })
}

// ── Logout ────────────────────────────────────────────────────────
export function useLogout() {
  const { clearAuth } = useAuthStore()
  const navigate = useNavigate()

  return useCallback(async () => {
    await logout()
    clearAuth()
    navigate('/login')
    toast.info('Déconnexion réussie')
  }, [clearAuth, navigate])
}