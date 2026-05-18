import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'
import { userInitials, userDisplayName } from '@/lib/utils'
import { BookOpen, LogOut } from 'lucide-react'

const NAV_ITEMS = [
    { label: 'Cours', icon: BookOpen, path: '/student/courses'},
]

export default function StudentLayout() {
    const { user } = useAuthStore()
    const location = useLocation()
    const navigate = useNavigate()
    const handleLogout = useLogout()

    return (
        <div className="flex min-h-screen">
            <aside className="w-[220px] min-w-[220px] bg-navy flex flex-col fixed top-0 left-0 bottom-0 z-50">
                <div className="px-6 py-7 border-b border-white/8">
                    <div className="font-display text-[22px] font-bold text-gold-2">EvalPro</div>
                    <div className="text-[11px] text-slate-2 mt-0.5">Espace Étudiant</div>
                </div>

                <nav className="flex-1 py-4">
                    <div className="text-[10px] font-semibold text-slate-custom tracking-widest uppercase px-6 py-3">
                        Navigation
                    </div>
                    {NAV_ITEMS.map(item => {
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
                                <span className="text-[17px] w-5 text-center">
                                    <item.icon size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:rotate-3"  />
                                </span>
                                <span>{item.label}</span>
                            </button>
                        )
                    })}
                </nav>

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
                                <div className="text-[11px] text-slate-2">{user.student_name ? 'Étudiant' : user.role}</div>
                            </div>
                            <button
                                onClick={handleLogout}
                                title="Déconnexion"
                                className="text-slate-2 hover:text-white text-sm"
                            >
                                <LogOut size={18} strokeWidth={1.75} className="transition-transform group-hover:translate-x-0.5" />
                            </button>
                        </div>
                    )}
                </div>
            </aside>

            <main className="ml-[220px] flex-1 p-8 animate-fade-in">
                <Outlet />
            </main>
        </div>
    )
}