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

// ── Helpers & Éléments Graphiques Partagés ───────────────────────────────────

function DeltaBadge({ value }: { value: number }) {
  if (value > 0) return (
    <span className="inline-flex items-center gap-1 text-success text-[11px] font-semibold">
      <TrendingUp size={11} /> +{value}
    </span>
  )
  if (value < 0) return (
    <span className="inline-flex items-center gap-1 text-danger text-[11px] font-semibold">
      <TrendingDown size={11} /> {value}
    </span>
  )
  return (
    <span className="inline-flex items-center gap-1 text-slate-2 text-[11px] font-medium">
      <Minus size={11} /> stable
    </span>
  )
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-slate-bg animate-pulse rounded-input ${className}`} />
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-3/60 rounded-input shadow-sm px-3 py-2 text-[12px]">
      <div className="font-semibold text-navy mb-1.5">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 mt-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
          <span className="text-slate-custom font-medium">{p.name} :</span>
          <span className="font-bold text-navy">{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  )
}

// ── Jauge Circulaire Simplifiée ───────────────────────────────────────────────
function CircularGauge({ value, max = 100, label, color }: {
  value: number; max?: number; label: string; color: string
}) {
  const pct = Math.min(100, (value / max) * 100)
  const r = 36
  const circ = 2 * Math.PI * r
  const dash = (pct / 100) * circ

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-20 h-20">
        <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90">
          <circle cx="44" cy="44" r={r} fill="none" stroke="#e2e8f0" strokeWidth="6.5" />
          <circle
            cx="44" cy="44" r={r} fill="none"
            stroke={color} strokeWidth="6.5"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-[16px] font-bold text-navy">{value.toFixed(0)}</span>
        </div>
      </div>
      <span className="text-[11px] font-semibold text-slate-custom mt-1.5 text-center leading-tight">{label}</span>
    </div>
  )
}

// ── Stat Card Compacte ────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, delta, suffix = '', color }: {
  icon: React.ElementType; label: string; value: string | number
  delta: number; suffix?: string; color: string
}) {
  return (
    <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-input flex items-center justify-center flex-shrink-0 border border-slate-3/10" style={{ backgroundColor: `${color}10` }}>
        <Icon size={18} strokeWidth={2} style={{ color }} />
      </div>
      <div>
        <div className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-0.5">{label}</div>
        <div className="font-display text-[22px] font-bold text-navy leading-none">
          {value}<span className="text-[12px] font-semibold text-slate-2 ml-0.5">{suffix}</span>
        </div>
        <div className="mt-1.5">
          <DeltaBadge value={delta} />
        </div>
      </div>
    </div>
  )
}

// ── COMPOSANT PRINCIPAL : TABLEAU DE BORD DIRECTION ───────────────────────────
export default function DirectorDashboard() {

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => getDashboardStats(),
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

  // Radar data par catégorie depuis le heatmap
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

  // Palette ordonnée aux couleurs Tech Blue & Sémantiques (Navy, Brand, Success, Warning, Neutral)
  const deptColors = ['#0f1b35', '#1a5f9e', '#1a8a57', '#b45309', '#5a5f72']

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={20} className="text-brand-primary" strokeWidth={2} />
            <h1 className="font-display text-2xl font-bold text-navy">Vue Directeur</h1>
          </div>
          <p className="text-slate-custom text-[13px] font-medium">
            Semestre 2 · Données administratives agrégées et anonymisées
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-warning rounded-full text-[11px] font-bold">
            <EyeOff size={12} />
            <span>Lecture seule</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 border border-brand-primary/10 text-brand-primary rounded-full text-[11px] font-bold">
            <Eye size={12} />
            <span>Anonymat garanti</span>
          </div>
        </div>
      </div>

      {/* ── Note de Confidentialité ───────────────────────────────────────── */}
      <div className="bg-slate-bg/60 border border-slate-3/60 rounded-card px-4 py-3 flex items-start gap-2.5">
        <ShieldCheck size={16} className="text-brand-primary flex-shrink-0 mt-0.5" />
        <p className="text-[12px] text-slate-custom font-medium leading-relaxed">
          Conformément aux protocoles de gouvernance académique, les identités individuelles des enseignants sont chiffrées et masquées. Les vues ci-dessous représentent les moyennes globales consolidées par pôle ou département.
        </p>
      </div>

      {/* ── KPI Globaux ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
              suffix="/100" color="#b45309"
            />
            <StatCard
              icon={BarChart3} label="Départements actifs"
              value={deptData.length || '—'}
              delta={0} color="#0f1b35"
            />
          </>
        )}
      </div>

      {/* ── Jauges & Profil Radar ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Bloc Jauges */}
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex flex-col justify-between">
          <h2 className="font-display text-[14.5px] font-bold text-navy mb-4">
            Indicateurs de Performance Clés
          </h2>
          {loadingStats ? (
            <Skeleton className="h-44" />
          ) : (
            <div className="grid grid-cols-2 gap-4 my-auto">
              <CircularGauge
                value={stats?.globalScore ?? 0}
                label="Score Global"
                color="#0f1b35"
              />
              <CircularGauge
                value={stats?.responseRate ?? 0}
                label="Participation"
                color="#1a8a57"
              />
              <CircularGauge
                value={Math.max(0, 100 - (stats?.activeAlerts ?? 0) * 10)}
                label="Indice Qualité"
                color="#b45309"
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

        {/* Profil Radar */}
        <div className="lg:col-span-2 bg-white rounded-card border border-slate-3/60 shadow-sm p-5">
          <h2 className="font-display text-[14.5px] font-bold text-navy mb-0.5">
            Profil Pédagogique Institutionnel
          </h2>
          <p className="text-[11px] font-medium text-slate-2 mb-4">Score moyen réparti par axe d'évaluation académique</p>

          {loadingHeat ? (
            <Skeleton className="h-48" />
          ) : radarData.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-slate-2 text-[12px] font-medium">
              <Activity size={24} className="mb-2 opacity-30" />
              Aucun critère consolidé disponible
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis
                  dataKey="criterion"
                  tick={{ fontSize: 10, fill: '#5a5f72', fontWeight: 500 }}
                />
                <Radar
                  name="Moyenne générale"
                  dataKey="score"
                  stroke="#1a5f9e"
                  fill="#1a5f9e"
                  fillOpacity={0.08}
                  strokeWidth={2}
                  dot={{ fill: '#b45309', strokeWidth: 0, r: 3.5 }}
                />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Graphiques Temporels & Comparatifs ────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Tendances dans le temps */}
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5">
          <h2 className="font-display text-[14.5px] font-bold text-navy mb-0.5">
            Évolution Temporelle
          </h2>
          <p className="text-[11px] font-medium text-slate-2 mb-4">Suivi du score institutionnel sur les derniers semestres</p>

          {loadingTrends ? (
            <Skeleton className="h-44" />
          ) : trends.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-2 text-[12px] font-medium">
              <Activity size={24} className="mb-2 opacity-30" />
              Historique des semestres insuffisant
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={175}>
              <AreaChart data={trends} margin={{ top: 4, right: 10, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="dirDashboardGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1a5f9e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1a5f9e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#8a8fa8', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8a8fa8', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone" dataKey="score" name="Score global"
                  stroke="#1a5f9e" strokeWidth={2} fill="url(#dirDashboardGrad)"
                  dot={{ fill: '#0f1b35', strokeWidth: 0, r: 3.5 }}
                  activeDot={{ r: 5, fill: '#0f1b35' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Comparatif Départemental */}
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5">
          <h2 className="font-display text-[14.5px] font-bold text-navy mb-0.5">
            Analyse des Pôles & Départements
          </h2>
          <p className="text-[11px] font-medium text-slate-2 mb-4">Moyennes sectorielles agrégées et ordonnées</p>

          {loadingRank ? (
            <Skeleton className="h-44" />
          ) : deptData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-slate-2 text-[12px] font-medium">
              <BarChart3 size={24} className="mb-2 opacity-30" />
              Données de classement indisponibles
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={deptData} layout="vertical" margin={{ top: 4, right: 30, bottom: 0, left: 0 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#8a8fa8', fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="dept" tick={{ fontSize: 11, fill: '#5a5f72', fontWeight: 500 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Score" radius={[0, 4, 4, 0]} barSize={12}>
                  {deptData.map((entry, idx) => (
                    <Cell key={entry.dept} fill={deptColors[idx % deptColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Synthèse Qualitative Globale ──────────────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={16} className="text-navy" strokeWidth={2} />
          <h2 className="font-display text-[14.5px] font-bold text-navy">Synthèse Éxécutive Consolidée</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: 'Pôle d\'Excellence',
              desc: deptData[0]
                ? `Les meilleurs indicateurs sont enregistrés par le pôle "${deptData[0].dept}" avec une performance moyenne de ${deptData[0].score}/100.`
                : 'Données analytiques indisponibles pour le trimestre actuel.',
              color: 'bg-emerald-50/60 border-emerald-100 text-success',
              dot: 'bg-success',
            },
            {
              label: 'Bilan Institutionnel',
              desc: stats
                ? `Rapport global établi à ${stats.globalScore?.toFixed(1)}/100, soutenu par une participation active des cohortes à hauteur de ${stats.responseRate}%.`
                : 'Calcul de la moyenne en cours d\'exécution.',
              color: 'bg-blue-50/60 border-brand-primary/10 text-brand-primary',
              dot: 'bg-brand-primary',
            },
            {
              label: 'Alertes & Vigilance',
              desc: stats && stats.activeAlerts > 0
                ? `Système d'audit : ${stats.activeAlerts} anomalie${stats.activeAlerts > 1 ? 's' : ''} ou écart de notation détecté. Veuillez solliciter un rapport d'infrastructure.`
                : 'Aucun écart critique ou alerte de cohérence détecté sur ce semestre.',
              color: stats?.activeAlerts
                ? 'bg-red-50/60 border-red-100 text-danger'
                : 'bg-slate-bg/70 border-slate-3/60 text-slate-custom',
              dot: stats?.activeAlerts ? 'bg-danger' : 'bg-slate-custom',
            },
          ].map(item => (
            <div key={item.label} className={`border rounded-input p-4 flex flex-col justify-between ${item.color}`}>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  <span className="text-[12px] font-bold uppercase tracking-wider">{item.label}</span>
                </div>
                <p className="text-[12.5px] leading-relaxed font-medium text-slate-custom">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}