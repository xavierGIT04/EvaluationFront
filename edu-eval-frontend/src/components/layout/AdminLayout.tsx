import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'
import { userInitials, userDisplayName } from '@/lib/utils'


import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarRange,
  GraduationCap,
  BookOpen,
  UserPlus,
  Megaphone,
  ListChecks,
  UserCog,
  BarChart3,
  BrainCircuit,
  Fingerprint,
  ShieldCheck,
  LogOut,
} from 'lucide-react'

export const NAV_ITEMS = [
    { label: 'Dashboard',     icon: LayoutDashboard, path: '/admin/dashboard',      roles: ['ADMIN', 'DIRECTOR'] },
    { label: 'Enseignants',   icon: Users,           path: '/admin/teachers',       roles: ['ADMIN'] },
    { label: 'Départements',  icon: Building2,       path: '/admin/departments',    roles: ['ADMIN'] },
    { label: 'Semestres',     icon: CalendarRange,   path: '/admin/semestres',      roles: ['ADMIN'] },
    { label: 'Étudiants',     icon: GraduationCap,   path: '/admin/students',       roles: ['ADMIN'] },
    { label: 'Cours',         icon: BookOpen,        path: '/admin/courses',        roles: ['ADMIN'] },
    { label: 'Enrollment',    icon: UserPlus,        path: '/admin/enrollement',    roles: ['ADMIN'] },
    { label: 'Campagnes',     icon: Megaphone,       path: '/admin/campaigns',      roles: ['ADMIN'] },
    { label: 'Critères',      icon: ListChecks,      path: '/admin/criteria',       roles: ['ADMIN'] },
    { label: 'Utilisateurs',  icon: UserCog,         path: '/admin/users',          roles: ['ADMIN'] },
    { label: 'Analytics',     icon: BarChart3,       path: '/admin/analytics',      roles: ['ADMIN', 'DIRECTOR'] },
    { label: 'IA & Clusters', icon: BrainCircuit,    path: '/admin/clusters',       roles: ['ADMIN', 'DIRECTOR'] },
    { label: 'Biais détectés',icon: Fingerprint,     path: '/admin/biases',         roles: ['ADMIN'] },
    { label: 'Vue Directeur', icon: ShieldCheck,     path: '/director/dashboard',   roles: ['DIRECTOR'] },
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
                <span className="w-5 flex justify-center">
                    <item.icon size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:rotate-3" />
                </span>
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
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-all duration-200 group"
              >
                <LogOut size={18} strokeWidth={1.75} className="transition-transform group-hover:translate-x-0.5" />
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