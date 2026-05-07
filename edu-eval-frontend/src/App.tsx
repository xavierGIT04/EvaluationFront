import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { tokenStorage } from '@/lib/apiClient'
import { getMe } from '@/services/authService'
import AppRouter from '@/router'
import PageLoader from '@/components/ui/PageLoader'
import { useState } from 'react'

export default function App() {
  const { setUser, setLoading, isLoading } = useAuthStore()
  const [bootstrapped, setBootstrapped] = useState(false)

  // Tenter de récupérer l'utilisateur courant au démarrage si un token existe
  useEffect(() => {
    async function bootstrap() {
      setLoading(true)
      const token = tokenStorage.getAccess()
      if (token) {
        try {
          const user = await getMe()
          setUser(user)
        } catch {
          // Token expiré / invalide — clearAuth est géré par l'intercepteur
        }
      }
      setLoading(false)
      setBootstrapped(true)
    }
    bootstrap()
  }, [setUser, setLoading])

  if (!bootstrapped || isLoading) return <PageLoader />

  return <AppRouter />
}
