import { useQuery } from '@tanstack/react-query'
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import {
  Users, CheckCircle2, Star, AlertTriangle, TrendingUp,
  TrendingDown, Minus, Award, BookOpen, Activity
} from 'lucide-react'
import { getDashboardStats, getHeatmap, getRanking, getTrends } from '@/services/analyticsService'
import { scoreHex } from '@/lib/utils'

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
      <Minus size={11} /> 0
    </span>
  )
}

function ScoreBar({ score, max = 100 }: { score: number; max?: number }) {
  const pct = Math.min(100, (score / max) * 100)
  const color = score >= 80 ? '#1a8a57' : score >= 60 ? '#1a5f9e' : score >= 40 ? '#d68910' : '#c0392b'
  return (
    <div className="h-1.5 bg-cream-2 rounded-full overflow-hidden w-full">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  )
}

// ── Skeleton ─────────────────────────────────────────────────────────────────
function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-cream-2 animate-pulse rounded-lg ${className}`} />
}

// ── KPI Card ─────────────────────────────────────────────────────────────────
interface KpiProps {
  label: string
  value: string | number
  delta: number
  icon: React.ElementType
  bg: string
  iconColor: string
  suffix?: string
}

function KpiCard({ label, value, delta, icon: Icon, bg, iconColor, suffix }: KpiProps) {
  return (
    <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5 flex items-start gap-4 hover:-translate-y-0.5 transition-all duration-200 group">
      <div className={`w-11 h-11 ${bg} rounded-[10px] flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110`}>
        <Icon size={18} strokeWidth={1.5} className={iconColor} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[11.5px] text-slate-custom mb-1 truncate">{label}</div>
        <div className="font-display text-[26px] font-bold text-navy leading-none">
          {value}<span className="text-[14px] text-slate-3 ml-0.5">{suffix}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-custom">
          <DeltaBadge value={delta} />
          <span className="text-slate-3">vs sem. préc.</span>
        </div>
      </div>
    </div>
  )
}

// ── Section Header ────────────────────────────────────────────────────────────
function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div>
        <h2 className="font-display text-[15px] font-semibold text-navy">{title}</h2>
        {subtitle && <p className="text-[11px] text-slate-3 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

// ── Heatmap Cell ─────────────────────────────────────────────────────────────
function HeatCell({ score }: { score: number }) {
  const opacity = Math.max(0.1, score / 100)
  const color = score >= 75 ? '#1a8a57' : score >= 55 ? '#1a5f9e' : score >= 35 ? '#d68910' : '#c0392b'
  return (
    <div
      className="rounded-[4px] flex items-center justify-center text-[10px] font-bold text-white h-9 transition-transform hover:scale-105 cursor-default"
      style={{ backgroundColor: color, opacity: 0.3 + opacity * 0.7 }}
      title={`Score : ${score.toFixed(0)}%`}
    >
      {score.toFixed(0)}
    </div>
  )
}

// ── Custom Tooltip ────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-cream-2 rounded-[10px] shadow-card px-3 py-2 text-[12px]">
      <div className="font-semibold text-navy mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-slate-custom">{p.name} :</span>
          <span className="font-semibold text-navy">{p.value?.toFixed(1)}</span>
        </div>
      ))}
    </div>
  )
}

// ── MAIN DASHBOARD ────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getDashboardStats,
    refetchInterval: 60_000,
  })

  const { data: heatmap = [], isLoading: loadingHeat } = useQuery({
    queryKey: ['heatmap'],
    queryFn: () => getHeatmap(),
    staleTime: 5 * 60_000,
  })

  const { data: ranking = [], isLoading: loadingRank } = useQuery({
    queryKey: ['ranking'],
    queryFn: () => getRanking({ page: 1 }),
    staleTime: 5 * 60_000,
  })

  const { data: trends = [], isLoading: loadingTrends } = useQuery({
    queryKey: ['trends'],
    queryFn: getTrends,
    staleTime: 5 * 60_000,
  })

  // ── KPI config ──────────────────────────────────────────────────────────────
  const kpis: KpiProps[] = [
    {
      label: 'Enseignants évalués',
      value: stats?.totalEvaluated ?? '—',
      delta: stats?.deltaPrev?.totalEvaluated ?? 0,
      icon: Users,
      bg: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      label: 'Taux de réponse',
      value: stats?.responseRate ?? '—',
      delta: stats?.deltaPrev?.responseRate ?? 0,
      icon: CheckCircle2,
      bg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      suffix: '%',
    },
    {
      label: 'Score moyen global',
      value: stats?.globalScore?.toFixed(1) ?? '—',
      delta: stats?.deltaPrev?.globalScore ?? 0,
      icon: Star,
      bg: 'bg-amber-50',
      iconColor: 'text-amber-500',
      suffix: '/100',
    },
    {
      label: 'Alertes actives',
      value: stats?.activeAlerts ?? '—',
      delta: stats?.deltaPrev?.activeAlerts ?? 0,
      icon: AlertTriangle,
      bg: 'bg-red-50',
      iconColor: 'text-red-500',
    },
  ]

  // ── Heatmap data processing ──────────────────────────────────────────────────
  // Ajout de filtres préventifs pour éliminer les valeurs nulles/indéfinies de la DB
  const departments = [...new Set(heatmap.map(c => c?.department).filter(Boolean))]
  const criteria = [...new Set(heatmap.map(c => c?.criterion).filter(Boolean))]
  const heatMatrix: Record<string, Record<string, number>> = {}

  heatmap.forEach(cell => {
    if (cell?.department && cell?.criterion) {
      if (!heatMatrix[cell.department]) heatMatrix[cell.department] = {}
      heatMatrix[cell.department][cell.criterion] = cell.score
    }
  })

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Dashboard Administrateur</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            Semestre 2 · 2025/2026 · Données en temps réel
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] text-emerald-700 font-semibold">Campagne active</span>
        </div>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-4 gap-4">
        {loadingStats
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
          : kpis.map(k => <KpiCard key={k.label} {...k} />)
        }
      </div>

      {/* ── Row 2 : Trends + Ranking ──────────────────────────────────────── */}
      <div className="grid grid-cols-5 gap-5">

        {/* Évolution des scores — 3/5 */}
        <div className="col-span-3 bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <SectionHeader
            title="Évolution des scores"
            subtitle="Score moyen pondéré sur les derniers semestres"
          />
          {loadingTrends ? (
            <Skeleton className="h-48" />
          ) : trends.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <Activity size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Aucune donnée de tendance disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={trends} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f1b35" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0f1b35" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Score"
                  stroke="#0f1b35"
                  strokeWidth={2}
                  fill="url(#scoreGrad)"
                  dot={{ fill: '#daa520', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#daa520' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top 5 Enseignants — 2/5 */}
        <div className="col-span-2 bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <SectionHeader
            title="Top enseignants"
            subtitle="Par score global pondéré"
          />
          {loadingRank ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10" />)}
            </div>
          ) : ranking.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <Award size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Aucun classement disponible
            </div>
          ) : (
            <div className="space-y-3">
              {ranking.slice(0, 5).map((entry, idx) => (
                <div key={entry?.teacher_id || idx} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                    idx === 0 ? 'bg-amber-100 text-amber-700' :
                      idx === 1 ? 'bg-slate-100 text-slate-600' :
                        idx === 2 ? 'bg-orange-50 text-orange-700' :
                          'bg-cream text-slate-3'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12.5px] font-medium text-navy truncate">{entry?.teacher_name || 'Enseignant inconnu'}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <ScoreBar score={entry?.global_score ?? 0} />
                      <span className="text-[10px] text-slate-3 flex-shrink-0 w-7 text-right">
                        {(entry?.global_score ?? 0).toFixed(0)}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-3 flex-shrink-0">
                    {entry?.submissions_count ?? 0} éval.
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Row 3 : Heatmap + Bar chart ───────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-5">

        {/* Heatmap Département × Critère */}
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <SectionHeader
            title="Heatmap — Scores par département"
            subtitle="Croisement département × critère d'évaluation"
          />
          {loadingHeat ? (
            <Skeleton className="h-48" />
          ) : heatmap.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <BookOpen size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Aucune donnée de heatmap disponible
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                <tr>
                  <th className="text-left text-slate-3 font-medium pb-2 pr-3 w-20">Dept.</th>
                  {criteria.slice(0, 5).map(c => (
                    <th key={c} className="text-center text-slate-3 font-medium pb-2 px-1 max-w-[60px]">
                      <span className="truncate block" title={c || 'Inconnu'}>
                        {c ? `${c.slice(0, 6)}.` : '—'}
                      </span>
                    </th>
                  ))}
                </tr>
                </thead>
                <tbody>
                {departments.map(dept => (
                  <tr key={dept}>
                    {/* PROTECTION LIGNE 351 : Ajout d'une sécurité sur dept.slice */}
                    <td className="text-slate-custom font-medium pr-3 py-1 truncate max-w-[80px]" title={dept || 'Inconnu'}>
                      {dept ? dept.slice(0, 8) : '—'}
                    </td>
                    {criteria.slice(0, 5).map(c => {
                      const score = heatMatrix[dept]?.[c] ?? 0
                      return (
                        <td key={c} className="px-1 py-1">
                          <HeatCell score={score} />
                        </td>
                      )
                    })}
                  </tr>
                ))}
                </tbody>
              </table>
              {/* Légende */}
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-cream-2">
                <span className="text-[10px] text-slate-3">Score :</span>
                {[
                  { label: '≥75', color: '#1a8a57' },
                  { label: '55–74', color: '#1a5f9e' },
                  { label: '35–54', color: '#d68910' },
                  { label: '<35', color: '#c0392b' },
                ].map(l => (
                  <div key={l.label} className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: l.color }} />
                    <span className="text-[10px] text-slate-3">{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bar Chart scores par département */}
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <SectionHeader
            title="Scores par département"
            subtitle="Score global moyen (sur 100)"
          />
          {loadingRank ? (
            <Skeleton className="h-48" />
          ) : ranking.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-3 text-[13px]">
              <Activity size={28} strokeWidth={1} className="mb-2 opacity-40" />
              Aucune donnée disponible
            </div>
          ) : (
            (() => {
              // Agréger par département
              const byDept: Record<string, { total: number; count: number }> = {}
              ranking.forEach(r => {
                // Filtrage préventif si le département est vide dans l'entrée du classement
                const dName = r?.department || 'Inconnu'
                if (!byDept[dName]) byDept[dName] = { total: 0, count: 0 }
                byDept[dName].total += r?.global_score ?? 0
                byDept[dName].count++
              })
              const deptData = Object.entries(byDept).map(([dept, v]) => ({
                dept: dept.length > 10 ? dept.slice(0, 10) + '…' : dept,
                score: +(v.total / v.count).toFixed(1),
              }))
              return (
                <ResponsiveContainer width="100%" height={190}>
                  <BarChart data={deptData} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                    <XAxis dataKey="dept" tick={{ fontSize: 10, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#8a8fa8' }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="score" name="Score" radius={[4, 4, 0, 0]}>
                      {deptData.map(entry => (
                        <Cell key={entry.dept} fill={scoreHex((entry.score / 100) * 5)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )
            })()
          )}
        </div>
      </div>

      {/* ── Row 4 : Alertes récentes ──────────────────────────────────────── */}
      {stats && stats?.activeAlerts > 0 && (
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-red-500" />
            <h2 className="font-display text-[15px] font-semibold text-navy">
              {stats.activeAlerts} alerte{stats.activeAlerts > 1 ? 's' : ''} active{stats.activeAlerts > 1 ? 's' : ''}
            </h2>
          </div>
          <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-input text-[12.5px] text-red-700">
            Des enseignants présentent des scores sous le seuil critique. Consultez la page{' '}
            <span className="font-semibold">Biais détectés</span> pour les détails et actions correctives.
          </div>
        </div>
      )}

    </div>
  )
}