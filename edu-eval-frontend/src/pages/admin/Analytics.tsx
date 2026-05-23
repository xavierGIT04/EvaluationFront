import { useQuery } from '@tanstack/react-query'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area,
} from 'recharts'
import { BarChart3, Users, Star, Activity, Download } from 'lucide-react'
import {
  getKPIs, getCriteriaBreakdown,
  getRanking, getTrends,
  downloadRankingCSV, downloadRankingExcel, triggerDownload,
} from '@/services/analyticsService'
import { getSemesters } from '@/services/syncService'
import { useState } from 'react'
import { toast } from 'sonner'
import type { AcademicSemester } from '@/types'
import TeacherRecommendations from './TeacherRecommendations'

export const CATEGORY_LABELS: Record<string, string> = {
  PEDAGOGY:     'Pédagogie',
  CONTENT:      'Contenu',
  BEHAVIOR:     'Comportement',
  AVAILABILITY: 'Disponibilité',
  ORGANIZATION: 'Organisation',
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`bg-slate-3/20 animate-pulse rounded-lg ${className}`} />
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-3/60 rounded-[10px] shadow-md px-3 py-2 text-[12px]">
      <div className="font-semibold text-navy mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-slate-custom">{p.name} :</span>
          <span className="font-semibold text-navy">
            {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function Analytics() {
  const [semesterId, setSemesterId] = useState<string>('')
  const [selectedTeacher, setSelectedTeacher] = useState<{ id: string; name: string } | null>(null)

  const { data: semesters = [] } = useQuery<AcademicSemester[]>({
    queryKey: ['semesters'],
    queryFn: () => getSemesters(),
  })

  const { data: kpis, isLoading: loadingKpis } = useQuery({
    queryKey: ['kpis', semesterId],
    queryFn: () => getKPIs(semesterId || undefined),
  })

  const { data: criteria = [], isLoading: loadingCriteria } = useQuery({
    queryKey: ['criteriaBreakdown', semesterId],
    queryFn: () => getCriteriaBreakdown(semesterId || undefined),
  })

  const { data: ranking = [], isLoading: loadingRanking } = useQuery({
    queryKey: ['ranking', semesterId],
    queryFn: () => getRanking({ semester_id: semesterId || undefined, top_n: 20 }),
  })

  const { data: trends = [], isLoading: loadingTrends } = useQuery({
    queryKey: ['trends'],
    queryFn: getTrends,
  })

  const radarData = criteria.map(c => ({
    criterion: CATEGORY_LABELS[c.criteria_category] ?? c.criteria_category,
    score: c.avg_score,
  }))

  async function handleDownloadCSV() {
    try {
      const blob = await downloadRankingCSV(semesterId || undefined)
      triggerDownload(blob, 'classement_enseignants.csv')
      toast.success('Export CSV téléchargé')
    } catch {
      toast.error('Erreur lors de l\'export CSV')
    }
  }

  async function handleDownloadExcel() {
    try {
      const blob = await downloadRankingExcel(semesterId || undefined)
      triggerDownload(blob, 'classement_enseignants.xlsx')
      toast.success('Export Excel téléchargé')
    } catch {
      toast.error('Export Excel non disponible (openpyxl requis)')
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Analytics avancée</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            Analyse multicritère · Classements détaillés
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input-base py-1.5 text-[13px] bg-white border border-slate-3/60 rounded-input focus:border-brand-primary"
            value={semesterId}
            onChange={e => setSemesterId(e.target.value)}
          >
            <option value="">Tous les semestres</option>
            {semesters.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} {s.is_active ? '(actif)' : ''}
              </option>
            ))}
          </select>
          <button onClick={handleDownloadCSV} className="btn-outline-style py-1.5 px-3 text-[12px] gap-1.5 border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors flex items-center">
            <Download size={14} /> CSV
          </button>
          <button onClick={handleDownloadExcel} className="btn-outline-style py-1.5 px-3 text-[12px] gap-1.5 border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors flex items-center">
            <Download size={14} /> Excel
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {loadingKpis ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)
        ) : kpis ? (
          <>
            {[
              { label: 'Total soumissions', value: kpis.total_submissions, icon: Activity, color: 'bg-blue-50 text-brand-primary' },
              { label: 'Enseignants évalués', value: kpis.teachers_evaluated, icon: Users, color: 'bg-emerald-50 text-success' },
              { label: 'Score moyen global', value: kpis.avg_global_score?.toFixed(1) ?? '—', icon: Star, color: 'bg-amber-50 text-warning', suffix: '/100' },
              { label: 'Taux de participation', value: `${kpis.participation_rate}`, icon: BarChart3, color: 'bg-purple-50 text-purple-600', suffix: '%' },
            ].map(k => (
              <div key={k.label} className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex items-start gap-4">
                <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center flex-shrink-0 ${k.color.split(' ')[0]}`}>
                  <k.icon size={18} strokeWidth={1.5} className={k.color.split(' ')[1]} />
                </div>
                <div>
                  <div className="text-[11.5px] text-slate-custom mb-1">{k.label}</div>
                  <div className="font-display text-[24px] font-bold text-navy leading-none">
                    {k.value}<span className="text-[13px] text-slate-2 ml-0.5">{k.suffix}</span>
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : null}
      </div>

      {/* Radar critères + Tendances */}
      <div className="grid grid-cols-2 gap-5">
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5">
          <h2 className="font-display text-[15px] font-semibold text-navy mb-1">Score moyen par critère</h2>
          <p className="text-[11px] text-slate-2 mb-3">Radar global sur 5</p>
          {loadingCriteria ? <Skeleton className="h-48" /> : radarData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-2 text-[13px]">Aucune donnée</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="criterion" tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'Inter, sans-serif' }} />
                <Radar name="Score" dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.1} strokeWidth={2} dot={{ fill: '#2563eb', r: 3, strokeWidth: 0 }} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5">
          <h2 className="font-display text-[15px] font-semibold text-navy mb-1">Évolution des scores</h2>
          <p className="text-[11px] text-slate-2 mb-3">Par semestre (historique complet)</p>
          {loadingTrends ? <Skeleton className="h-48" /> : trends.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-2 text-[13px]">Aucune donnée</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={trends} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'Inter, sans-serif' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b', fontFamily: 'Inter, sans-serif' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" name="Score" stroke="#2563eb" strokeWidth={2} fill="url(#ag)"
                      dot={{ fill: '#2563eb', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#1d4ed8' }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Classement complet */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-3/60 flex items-center justify-between">
          <h2 className="font-display text-[15px] font-semibold text-navy">
            Classement complet ({ranking.length} enseignants)
          </h2>
        </div>
        {loadingRanking ? (
          <div className="space-y-0">{[1,2,3,4,5].map(i => <div key={i} className="h-12 border-b border-slate-3/60 animate-pulse bg-slate-bg/50" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30">
                <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Rang</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Enseignant</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Département</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Score</th>
                <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Éval.</th>
                <th className="px-5 py-3 text-right font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Actions</th>
              </tr>
              </thead>
              <tbody>
              {ranking.map((r, i) => (
                <tr key={r.teacher_id} className="border-b border-slate-3/60 last:border-0 hover:bg-slate-bg/40 transition-colors">
                  <td className="px-5 py-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      i === 0 ? 'bg-emerald-50 text-success' :
                        i === 1 ? 'bg-blue-50 text-brand-primary' :
                          i === 2 ? 'bg-amber-50 text-warning' :
                            'bg-slate-3/20 text-slate-custom'
                    }`}>{i + 1}</div>
                  </td>
                  <td className="px-5 py-3 font-medium text-navy">{r.teacher_name}</td>
                  <td className="px-5 py-3 text-slate-custom">{r.department}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 bg-slate-3/30 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, r.global_score)}%`,
                            backgroundColor: r.global_score >= 75 ? '#059669' : r.global_score >= 55 ? '#2563eb' : '#d97706',
                          }}
                        />
                      </div>
                      <span className="font-semibold text-navy text-[13px]">{r.global_score.toFixed(1)}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-custom">{r.submissions_count}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setSelectedTeacher({ id: r.teacher_id, name: r.teacher_name })}
                      className="text-[12px] font-semibold text-brand-primary hover:text-brand-hover bg-brand-primary/10 hover:bg-brand-primary/20 px-2.5 py-1 rounded-[6px] transition-colors"
                    >
                      Voir l'analyse
                    </button>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DES RECOMMANDATIONS IA */}
      {selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          {/* Arrière-plan flouté / assombri */}
          <div
            className="fixed inset-0 bg-navy/40 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedTeacher(null)}
          />

          {/* Conteneur du Modal */}
          <div className="relative bg-white rounded-card shadow-xl border border-slate-3/60 w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden animate-slide-up">

            {/* Header du Modal */}
            <div className="px-6 py-4 border-b border-slate-3/60 flex items-center justify-between bg-slate-bg">
              <div>
                <span className="text-[10px] font-bold tracking-wider text-brand-primary uppercase">Rapport d'aide à la décision</span>
                <h3 className="font-display text-[16px] font-bold text-navy mt-0.5">
                  Analyse IA & Recommandations pour l'Enseignant: {selectedTeacher.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTeacher(null)}
                className="text-slate-custom hover:text-navy text-[16px] font-semibold w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-3/20 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Corps du Modal (Scrollable internement) */}
            <div className="p-6 overflow-y-auto bg-slate-bg/50 flex-1">
              <TeacherRecommendations
                teacherId={selectedTeacher.id}
                teacherName={selectedTeacher.name}
                semesterId={semesterId || undefined}
              />
            </div>

            {/* Footer du Modal */}
            <div className="px-6 py-3 border-t border-slate-3/60 bg-slate-bg/50 flex justify-end">
              <button
                onClick={() => setSelectedTeacher(null)}
                className="py-1.5 px-4 text-[13px] border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors font-medium"
              >
                Fermer la fenêtre
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}