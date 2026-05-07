import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'
import { userInitials, userDisplayName } from '@/lib/utils'

const NAV_ITEMS = [
  { label: 'Dashboard',     icon: '📊', path: '/admin/dashboard',      roles: ['ADMIN', 'DIRECTOR'] },
  { label: 'Enseignants',   icon: '👩‍🏫', path: '/admin/teachers',       roles: ['ADMIN'] },
  { label: 'Étudiants',     icon: '🎓', path: '/admin/students',        roles: ['ADMIN'] },
  { label: 'Cours',         icon: '📖', path: '/admin/courses',         roles: ['ADMIN'] },
  { label: 'Campagnes',     icon: '📢', path: '/admin/campaigns',       roles: ['ADMIN'] },
  { label: 'Critères',      icon: '📋', path: '/admin/criteria',        roles: ['ADMIN'] },
  { label: 'Utilisateurs',  icon: '👥', path: '/admin/users',           roles: ['ADMIN'] },
  { label: 'Analytics',     icon: '📈', path: '/admin/analytics',       roles: ['ADMIN', 'DIRECTOR'] },
  { label: 'IA & Clusters', icon: '🤖', path: '/admin/clusters',        roles: ['ADMIN', 'DIRECTOR'] },
  { label: 'Biais détectés',icon: '⚖️', path: '/admin/biases',          roles: ['ADMIN'] },
  { label: 'Exports',       icon: '📄', path: '/admin/reports',         roles: ['ADMIN'] },
  { label: 'Notifications', icon: '🔔', path: '/admin/notifications',   roles: ['ADMIN'] },
  { label: 'Audit',         icon: '🛡️', path: '/admin/audit',           roles: ['ADMIN'] },
  { label: 'RGPD',          icon: '🔏', path: '/admin/gdpr',            roles: ['ADMIN'] },
  { label: 'Sync Logs',     icon: '🔄', path: '/admin/sync-logs',       roles: ['ADMIN'] },
  { label: 'Système',       icon: '💚', path: '/admin/health',          roles: ['ADMIN'] },
  { label: 'Vue Directeur', icon: '🏛️', path: '/director/dashboard',    roles: ['DIRECTOR'] },
] as const

export default function AdminLayout() {
  const { user } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const handleLogout = useLogout()

  const visibleItems = NAV_ITEMS.filter(
    item => !user?.role || (item.roles as readonly string[]).includes(user.role)
  )

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-[220px] min-w-[220px] bg-navy flex flex-col fixed top-0 left-0 bottom-0 z-50">
        {/* Logo */}
        <div className="px-6 py-7 border-b border-white/8">
          <div className="font-display text-[22px] font-bold text-gold-2 tracking-tight">EvalPro</div>
          <div className="text-[11px] text-slate-2 mt-0.5 font-light">Plateforme d'évaluation</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="text-[10px] font-semibold text-slate-custom tracking-widest uppercase px-6 py-3">
            Navigation
          </div>
          {visibleItems.map(item => {
            const active = location.pathname.startsWith(item.path)
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={[
                  'w-full flex items-center gap-2.5 px-6 py-2.5 text-[13.5px] transition-all duration-150 border-l-[3px] text-left',
                  active
                    ? 'text-gold-2 bg-gold/10 border-l-gold font-medium'
                    : 'text-slate-2 border-l-transparent hover:text-white hover:bg-white/5',
                ].join(' ')}
              >
                <span className="text-[17px] w-5 text-center">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="px-6 py-4 border-t border-white/8">
          {user && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold to-gold-2 flex items-center justify-center text-[11px] font-bold text-navy flex-shrink-0">
                {userInitials(user)}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="text-[12.5px] font-semibold text-white truncate">
                  {userDisplayName(user)}
                </div>
                <div className="text-[11px] text-slate-2">{user.role}</div>
              </div>
              <button
                onClick={handleLogout}
                title="Déconnexion"
                className="text-slate-2 hover:text-white text-sm transition-colors"
              >
                🚪
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-[220px] flex-1 flex flex-col min-h-screen">
        <div className="flex-1 p-8 animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  )
}