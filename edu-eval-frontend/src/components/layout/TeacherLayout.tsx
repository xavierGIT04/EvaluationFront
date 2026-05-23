import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'
import { userInitials, userDisplayName } from '@/lib/utils'
import { ClipboardList,  LogOut, User } from 'lucide-react'

const NAV_ITEMS = [
  { label: 'Mon profil', icon: User, path: '/teacher/profile' },
  { label: 'Mes évaluations', icon: ClipboardList, path: '/teacher/evaluations' },
]

export default function TeacherLayout() {
  const { user } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const handleLogout = useLogout()

  return (
    <div className="flex min-h-screen bg-slate-bg">
      {/* Sidebar - Espace Enseignant */}
      <aside className="w-[220px] min-w-[220px] bg-navy flex flex-col fixed top-0 left-0 bottom-0 z-50 shadow-md">
        {/* Logo & Contexte */}
        <div className="px-6 py-7 border-b border-slate-3/10">
          <div className="font-display text-[22px] font-bold text-white tracking-tight flex items-center gap-2">
            <span className="w-2 h-5 bg-brand-primary rounded-full inline-block"></span>
            EduEval
          </div>
          <div className="text-[11px] text-slate-2 mt-0.5 font-light">Espace Enseignant</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="text-[10px] font-semibold text-slate-2/50 tracking-widest uppercase px-6 py-3">
            Navigation
          </div>
          {NAV_ITEMS.map(item => {
            const active = location.pathname.startsWith(item.path)
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={[
                  'w-full flex items-center gap-2.5 px-6 py-2.5 text-[13.5px] transition-all duration-150 border-l-[3px] text-left group',
                  active
                    ? 'text-white bg-brand-primary/10 border-l-brand-primary font-medium'
                    : 'text-slate-2 border-l-transparent hover:text-white hover:bg-white/5',
                ].join(' ')}
              >
              <span className="w-5 flex justify-center">
                <item.icon
                  size={18}
                  strokeWidth={1.5}
                  className={`transition-transform duration-300 group-hover:rotate-3 ${active ? 'text-brand-primary' : ''}`}
                />
              </span>
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* User footer */}
        <div className="px-6 py-4 border-t border-slate-3/10">
          {user && (
            <div className="flex items-center gap-2.5">
              {/* Avatar avec le nouveau dégradé technologique bleu */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-primary to-blue-400 flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0 shadow-sm">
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
                className="p-2 text-slate-2 hover:text-red-400 rounded-lg hover:bg-white/5 transition-all duration-200 group"
              >
                <LogOut size={18} strokeWidth={1.75} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-[220px] flex-1 flex flex-col min-h-screen">
        {/* Fond slate-bg très épuré pour mettre en valeur les statistiques personnelles de l'enseignant */}
        <div className="flex-1 p-8 bg-slate-bg animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  )
}