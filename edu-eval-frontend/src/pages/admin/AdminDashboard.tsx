import { useQuery } from '@tanstack/react-query'
import { getDashboardStats } from '@/services/analyticsService'
import { Users, CheckCircle2, Star, AlertTriangle } from 'lucide-react';


export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getDashboardStats,
    refetchInterval: 60_000,
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-white rounded-card animate-pulse border border-cream-2" />
        ))}
      </div>
    )
  }

  const kpis = [
    {
      label: 'Enseignants évalués',
      value: stats?.totalEvaluated ?? '—',
      icon: Users,
      delta: `↑ +${stats?.deltaPrev.totalEvaluated ?? 0} vs sem. préc.`,
      ok: true,
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600'
    },
    {
      label: 'Taux de réponse',
      value: `${stats?.responseRate ?? '—'}%`,
      icon: CheckCircle2,
      delta: `↑ +${stats?.deltaPrev.responseRate ?? 0}%`,
      ok: true,
      bg: 'bg-green-50',
      iconColor: 'text-green-600'
    },
    {
      label: 'Score moyen global',
      value: stats?.globalScore?.toFixed(1) ?? '—',
      icon: Star,
      delta: `↑ +${stats?.deltaPrev.globalScore ?? 0}`,
      ok: true,
      bg: 'bg-yellow-50',
      iconColor: 'text-yellow-600'
    },
    {
      label: 'Alertes actives',
      value: stats?.activeAlerts ?? '—',
      icon: AlertTriangle,
      delta: `↑ +${stats?.deltaPrev.activeAlerts ?? 0} nouveaux`,
      ok: false,
      bg: 'bg-red-50',
      iconColor: 'text-red-600'
    },
  ]

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Dashboard général</h1>
        <p className="text-slate-custom text-[13px] mt-1">Semestre 2 · 2025/2026</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpis.map(k => (
          <div key={k.label} className="bg-white rounded-card border border-cream-2 shadow-sm p-5 flex items-start gap-4 hover:-translate-y-0.5 transition-transform">
            <div className={`w-11 h-11 ${k.bg} rounded-[10px] flex items-center justify-center text-xl flex-shrink-0`}>
              <k.icon size={18} strokeWidth={1.5}  />

            </div>
            <div>
              <div className="text-[11.5px] text-slate-custom mb-1">{k.label}</div>
              <div className="font-display text-[26px] font-bold text-navy leading-none">{k.value}</div>
              <div className={`text-[11.5px] mt-1 ${k.ok ? 'text-green-700' : 'text-red-600'}`}>{k.delta}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder charts — à compléter avec Recharts */}
      <div className="grid grid-cols-2 gap-5 mb-5">
        <div className="bg-white rounded-card border border-cream-2 p-5 shadow-sm">
          <div className="font-display text-[15px] font-semibold text-navy mb-4">Heatmap — Scores par département</div>
          <div className="h-48 bg-cream rounded-lg flex items-center justify-center text-slate-3 text-sm">
            → Composant en developpement
          </div>
        </div>
        <div className="bg-white rounded-card border border-cream-2 p-5 shadow-sm">
          <div className="font-display text-[15px] font-semibold text-navy mb-4">Classement — Top enseignants</div>
          <div className="h-48 bg-cream rounded-lg flex items-center justify-center text-slate-3 text-sm">
            → Composant en developpement
          </div>
        </div>
      </div>

    </div>
  )
}
