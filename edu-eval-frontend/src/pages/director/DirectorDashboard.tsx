import { useQuery } from '@tanstack/react-query'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts'
import {
  ShieldCheck, TrendingUp, TrendingDown, Minus,
  Eye, EyeOff, BarChart3, Users, Star, Activity,
} from 'lucide-react'
import { getDashboardStats, getRanking, getTrends, getHeatmap } from '@/services/analyticsService'

// ── Helpers ───────────────────────────────────────────────────────────────────

function DeltaBadge({ value }: { value: number }) {
  if (value > 0) return (
    <span className="inline-flex items-center gap-1 text-emerald-600 text-[11px] font-semibold">
      <TrendingUp size={11} /> +{value}
    </span>
  )
  if (value < 0) return (
    <span className="inline-flex items-center gap-1 text-red-500 text-[11px] font-semibold">
      <TrendingDown size={11} /> {value}
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1 text-slate-400 text-[11px]">
      <Minus size={11} /> stable
    </span>
  )
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-cream-2 animate-pulse rounded-lg ${className}`} />
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-cream-2 rounded-[10px] shadow-card px-3 py-2 text-[12px]">
      <div className="font-semibold text-navy mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-slate-custom">{p.name} :</span>
          <span className="font-semibold text-navy">{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  )
}

// ── Jauge circulaire simple ───────────────────────────────────────────────────
function CircularGauge({ value, max = 100, label, color }: {
  value: number; max?: number; label: string; color: string
}) {
  const pct = Math.min(100, (value / max) * 100)
  const r = 36
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90">
          <circle cx="44" cy="44" r={r} fill="none" stroke="#e8e6e1" strokeWidth="7" />
          <circle
            cx="44" cy="44" r={r} fill="none"
            stroke={color} strokeWidth="7"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-[17px] font-bold text-navy">{value.toFixed(0)}</span>
        </div>
      </div>
      <span className="text-[11px] text-slate-custom mt-1 text-center leading-tight">{label}</span>
    </div>
  )
}

// ── Stat card compacte ────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, delta, suffix = '', color }: {
  icon: React.ElementType; label: string; value: string | number
  delta: number; suffix?: string; color: string
}) {
  return (
    <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}18` }}>
        <Icon size={18} strokeWidth={1.5} style={{ color }} />
      </div>
      <div>
        <div className="text-[11px] text-slate-custom mb-0.5">{label}</div>
        <div className="font-display text-[22px] font-bold text-navy leading-none">
          {value}<span className="text-[12px] text-slate-3 ml-0.5">{suffix}</span>
        </div>
        <div className="mt-1">
          <DeltaBadge value={delta} />
        </div>
      </div>
    </div>
  )
}

// ── MAIN DIRECTOR DASHBOARD ───────────────────────────────────────────────────
export default function DirectorDashboard() {

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getDashboardStats,
    refetchInterval: 120_000,
  })

  const { data: trends = [], isLoading: loadingTrends } = useQuery({
    queryKey: ['trends'],
    queryFn: getTrends,
    staleTime: 5 * 60_000,
  })

  const { data: ranking = [], isLoading: loadingRank } = useQuery({
    queryKey: ['ranking'],
    queryFn: () => getRanking(),
    staleTime: 5 * 60_000,
  })

  const { data: heatmap = [], isLoading: loadingHeat } = useQuery({
    queryKey: ['heatmap'],
    queryFn: () => getHeatmap(),
    staleTime: 5 * 60_000,
  })

  // Agréger scores par département depuis le ranking
  const byDept: Record<string, { total: number; count: number }> = {}
  ranking.forEach(r => {
    if (!byDept[r.department]) byDept[r.department] = { total: 0, count: 0 }
    byDept[r.department].total += r.global_score
    byDept[r.department].count++
  })
  const deptData = Object.entries(byDept).map(([dept, v]) => ({
    dept: dept.length > 12 ? dept.slice(0, 12) + '…' : dept,
    score: +(v.total / v.count).toFixed(1),
    count: v.count,
  })).sort((a, b) => b.score - a.score)

  // Radar data par catégorie depuis heatmap
  const byCategory: Record<string, { total: number; count: number }> = {}
  heatmap.forEach(cell => {
    if (!byCategory[cell.criterion]) byCategory[cell.criterion] = { total: 0, count: 0 }
    byCategory[cell.criterion].total += cell.score
    byCategory[cell.criterion].count++
  })
  const radarData = Object.entries(byCategory).map(([criterion, v]) => ({
    criterion: criterion.length > 12 ? criterion.slice(0, 12) + '…' : criterion,
    score: +(v.total / v.count).toFixed(1),
  }))

  const deptColors = ['#0f1b35', '#1a5f9e', '#daa520', '#1a8a57', '#c0392b']

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={20} className="text-navy" strokeWidth={1.5} />
            <h1 className="font-display text-2xl font-bold text-navy">Vue Directeur</h1>
          </div>
          <p className="text-slate-custom text-[13px]">
            Semestre 2 · 2025/2026 · Données agrégées et anonymisées
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full">
            <EyeOff size={12} className="text-amber-700" />
            <span className="text-[11px] text-amber-700 font-semibold">Accès lecture seule</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 border border-blue-200 rounded-full">
            <Eye size={12} className="text-blue-700" />
            <span className="text-[11px] text-blue-700 font-semibold">Données anonymisées</span>
          </div>
        </div>
      </div>

      {/* ── Bandeau informatif ────────────────────────────────────────────── */}
      <div className="bg-navy/4 border border-navy/10 rounded-card px-5 py-3 flex items-center gap-3">
        <ShieldCheck size={16} className="text-navy flex-shrink-0" strokeWidth={1.5} />
        <p className="text-[12.5px] text-navy/80 leading-relaxed">
          En tant que directeur, vous accédez aux données agrégées par département. Les identités individuelles des enseignants sont masquées conformément à la politique de confidentialité de la plateforme.
        </p>
      </div>

      {/* ── KPI Globaux ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-4">
        {loadingStats ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : (
          <>
            <StatCard
              icon={Users} label="Enseignants évalués"
              value={stats?.totalEvaluated ?? '—'}
              delta={stats?.deltaPrev?.totalEvaluated ?? 0}
              color="#1a5f9e"
            />
            <StatCard
              icon={Activity} label="Taux de participation"
              value={stats?.responseRate ?? '—'}
              delta={stats?.deltaPrev?.responseRate ?? 0}
              suffix="%" color="#1a8a57"
            />
            <StatCard
              icon={Star} label="Score institutionnel"
              value={stats?.globalScore?.toFixed(1) ?? '—'}
              delta={stats?.deltaPrev?.globalScore ?? 0}
              suffix="/100" color="#daa520"
            />
            <StatCard
              icon={BarChart3} label="Départements actifs"
              value={deptData.length || '—'}
              delta={0} color="#0f1b35"
            />
          </>
        )}
      </div>

      {/* ── Jauges + Radar ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-5">

        {/* Jauges par dimension */}
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <h2 className="font-display text-[15px] font-semibold text-navy mb-4">
            Indicateurs clés
          </h2>
          {loadingStats ? (
            <Skeleton className="h-40" />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <CircularGauge
                value={stats?.globalScore ?? 0}
                label="Score global"
                color="#0f1b35"
              />
              <CircularGauge
                value={stats?.responseRate ?? 0}
                label="Participation"
                color="#1a8a57"
              />
              <CircularGauge
                value={Math.max(0, 100 - (stats?.activeAlerts ?? 0) * 10)}
                label="Qualité globale"
                color="#daa520"
              />
              <CircularGauge
                value={stats?.totalEvaluated ?? 0}
                max={50}
                label="Couverture"
                color="#1a5f9e"
              />
            </div>
          )}
        </div>

        {/* Radar par critère */}
        <div className="col-span-2 bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <h2 className="font-display text-[15px] font-semibold text-navy mb-1">
            Profil pédagogique global
          </h2>
          <p className="text-[11px] text-slate-3 mb-3">Score moyen par critère d'évaluation (toutes données agrégées)</p>
          {loadingHeat ? (
            <Skeleton className="h-48" />
          ) : radarData.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <Activity size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="#e8e6e1" />
                <PolarAngleAxis
                  dataKey="criterion"
                  tick={{ fontSize: 10, fill: '#8a8fa8' }}
                />
                <Radar
                  name="Score moyen"
                  dataKey="score"
                  stroke="#0f1b35"
                  fill="#0f1b35"
                  fillOpacity={0.12}
                  strokeWidth={2}
                  dot={{ fill: '#daa520', strokeWidth: 0, r: 3 }}
                />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Row : Tendances + Scores par département ──────────────────────── */}
      <div className="grid grid-cols-2 gap-5">

        {/* Tendances dans le temps */}
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <h2 className="font-display text-[15px] font-semibold text-navy mb-1">
            Tendance institutionnelle
          </h2>
          <p className="text-[11px] text-slate-3 mb-3">Évolution du score global sur les semestres</p>
          {loadingTrends ? (
            <Skeleton className="h-44" />
          ) : trends.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <Activity size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Données insuffisantes
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={175}>
              <AreaChart data={trends} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="dirGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#daa520" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#daa520" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone" dataKey="score" name="Score institutionnel"
                  stroke="#daa520" strokeWidth={2.5} fill="url(#dirGrad)"
                  dot={{ fill: '#0f1b35', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#0f1b35' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Scores anonymisés par département */}
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <h2 className="font-display text-[15px] font-semibold text-navy mb-1">
            Performance par département
          </h2>
          <p className="text-[11px] text-slate-3 mb-3">Score moyen agrégé — données anonymisées</p>
          {loadingRank ? (
            <Skeleton className="h-44" />
          ) : deptData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <BarChart3 size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Aucune donnée disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={deptData} layout="vertical" margin={{ top: 4, right: 40, bottom: 0, left: 0 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="dept" tick={{ fontSize: 11, fill: '#5a5f72' }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Score" radius={[0, 4, 4, 0]}>
                  {deptData.map((entry, idx) => (
                    <Cell key={entry.dept} fill={deptColors[idx % deptColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Synthèse qualitative ─────────────────────────────────────────── */}
      <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={16} className="text-navy" strokeWidth={1.5} />
          <h2 className="font-display text-[15px] font-semibold text-navy">Synthèse exécutive</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: 'Points forts identifiés',
              desc: deptData[0]
                ? `Le département "${deptData[0].dept}" affiche les meilleures performances avec un score de ${deptData[0].score}/100.`
                : 'Aucune donnée disponible pour cette période.',
              color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
              dot: 'bg-emerald-500',
            },
            {
              label: 'Score institutionnel',
              desc: stats
                ? `Score global de ${stats.globalScore?.toFixed(1)}/100 avec un taux de participation de ${stats.responseRate}%.`
                : 'Données en cours de chargement.',
              color: 'bg-blue-50 border-blue-200 text-blue-800',
              dot: 'bg-blue-500',
            },
            {
              label: 'Points d\'attention',
              desc: stats && stats.activeAlerts > 0
                ? `${stats.activeAlerts} alerte${stats.activeAlerts > 1 ? 's' : ''} détectée${stats.activeAlerts > 1 ? 's' : ''}. Contacter l'administrateur pour les détails.`
                : 'Aucune alerte critique détectée sur cette période.',
              color: stats?.activeAlerts
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-slate-50 border-slate-200 text-slate-700',
              dot: stats?.activeAlerts ? 'bg-red-500' : 'bg-slate-400',
            },
          ].map(item => (
            <div key={item.label} className={`border rounded-[10px] p-4 ${item.color}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                <span className="text-[12px] font-semibold">{item.label}</span>
              </div>
              <p className="text-[11.5px] leading-relaxed opacity-90">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}