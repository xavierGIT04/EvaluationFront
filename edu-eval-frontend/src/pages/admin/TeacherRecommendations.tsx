import { useState, useEffect } from 'react'
import { Sparkles, AlertCircle, CheckCircle2, TrendingUp, ShieldAlert } from 'lucide-react'
import { getRecommendations, RecommendationResult } from '@/services/analyticsService'

const CATEGORY_LABELS: Record<string, string> = {
  PEDAGOGY:     'Pédagogie',
  CONTENT:      'Contenu',
  BEHAVIOR:     'Comportement',
  AVAILABILITY: 'Disponibilité',
  ORGANIZATION: 'Organisation',
}


interface TeacherRecommendationsProps {
  teacherId: string
  teacherName: string
  semesterId?: string
  onBack?: () => void
}

export default function TeacherRecommendations({
                                                 teacherId,
                                                 semesterId,
                                               }: TeacherRecommendationsProps) {

  const [data, setData] = useState<RecommendationResult | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!teacherId) return
      setLoading(true)
      setError(null)
      try {
        const result = await getRecommendations(teacherId, semesterId)
        setData(result)
      } catch (err: any) {
        console.error(err)
        setError("Impossible de charger les recommandations IA pour cet enseignant.")
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [teacherId, semesterId])

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Gestion des États d'Erreur ───────────────────────────────────── */}
      {error && (
        <div className="p-4 bg-red-50/60 border border-red-200/60 text-danger text-[13px] rounded-input flex items-start gap-2.5 shadow-sm">
          <AlertCircle size={16} className="text-danger flex-shrink-0 mt-0.5" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* ── Loader d'analyse IA unifié ───────────────────────────────────── */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-card border border-slate-3/60 shadow-sm">
          <div className="relative flex items-center justify-center">
            <div className="animate-spin rounded-full h-9 w-9 border-2 border-slate-3/30 border-b-brand-primary"></div>
            <Sparkles size={14} className="absolute text-brand-primary animate-pulse" />
          </div>
          <p className="mt-3 text-[13px] font-medium text-slate-custom">
            Interrogation du modèle et génération des recommandations...
          </p>
        </div>
      )}

      {/* ── Contenu Principal de l'Analyse ───────────────────────────────── */}
      {!loading && data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">

          {/* 📊 Widget Note Globale */}
          <div className="bg-white p-6 rounded-card border border-slate-3/60 shadow-sm flex flex-col items-center justify-center text-center">
            <h4 className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-3">Note Globale</h4>

            <div className="flex items-baseline gap-0.5">
              <span className={`text-[44px] font-mono font-black tracking-tight leading-none ${
                data.global_avg && data.global_avg >= 7.5 ? 'text-success' :
                  data.global_avg && data.global_avg >= 5 ? 'text-warning' : 'text-danger'
              }`}>
                {data.global_avg ? data.global_avg.toFixed(1) : '—'}
              </span>
              <span className="text-[13px] text-slate-2 font-bold">/10</span>
            </div>

            <div className="mt-5 w-full pt-4 border-t border-slate-3/20">
              {data.needs_improvement ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-warning border border-amber-200 text-[12px] font-semibold">
                  <ShieldAlert size={14} />
                  <span>Vigilance requise</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-success border border-emerald-100 text-[12px] font-semibold">
                  <CheckCircle2 size={14} />
                  <span>Profil satisfaisant</span>
                </div>
              )}
            </div>
          </div>

          {/* 🧠 Cartes des critères & Plans d'actions d'Intelligence Artificielle */}
          <div className="md:col-span-2 space-y-4">
            {data.recommendations.map((rec) => {
              const isLow = rec.avg_score < 5
              const isMedium = rec.avg_score >= 5 && rec.avg_score < 7.5

              return (
                <div
                  key={rec.criteria_id}
                  className="bg-white p-5 rounded-card border border-slate-3/60 shadow-sm transition-all hover:border-slate-400"
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[10px] font-bold font-mono uppercase bg-slate-bg border border-slate-3/60 text-slate-custom">
                        {CATEGORY_LABELS[rec.category] ?? rec.category}
                      </span>
                      <h5 className="text-[14px] font-bold text-navy mt-1.5">{rec.criteria_name}</h5>
                    </div>

                    {/* Badge de Score Sémantique */}
                    <span className={`font-mono text-[12px] font-bold px-2.5 py-0.5 rounded-full border flex-shrink-0 ${
                      isLow ? 'bg-red-50 text-danger border-red-100' :
                        isMedium ? 'bg-amber-50 text-warning border-amber-200' :
                          'bg-emerald-50 text-success border-emerald-100'
                    }`}>
                      {rec.avg_score.toFixed(1)}/10
                    </span>
                  </div>

                  {/* Conteneur de recommandation textuelle */}
                  <div className="bg-slate-bg/60 rounded-input p-3 text-[12.5px] text-slate-custom border border-slate-3/40 flex items-start gap-2">
                    <TrendingUp size={14} className="text-brand-primary flex-shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-medium">
                      {rec.recommendation || "Les évaluations sont excellentes pour ce critère. Aucune mesure corrective requise."}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}