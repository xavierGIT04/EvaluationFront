import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { getSubmissions } from '@/services/evalService'
import { formatScoreOn5, fmtDateTime } from '@/lib/utils'
import type { EvaluationSubmission } from '@/types'
import { Inbox, ClipboardList, Calendar, Bookmark } from 'lucide-react'

const CATEGORY_LABELS: Record<string, string> = {
  PEDAGOGY:     'Pédagogie',
  CONTENT:      'Contenu',
  BEHAVIOR:     'Comportement',
  AVAILABILITY: 'Disponibilité',
  ORGANIZATION: 'Organisation',
}

// ── Pilule de Score Sémantique Unifiée ───────────────────────────────────────
function ScorePill({ score }: { score: string }) {
  const n = parseFloat(score)
  const on5 = (n / 100) * 5

  let badgeColors = 'bg-slate-bg border-slate-3/40 text-slate-custom'
  if (on5 >= 4.0) badgeColors = 'bg-emerald-50 text-success border-emerald-200'
  else if (on5 >= 2.5) badgeColors = 'bg-amber-50 text-warning border-amber-200'
  else if (on5 > 0) badgeColors = 'bg-red-50 text-danger border-red-200'

  return (
    <span className={`inline-flex items-center px-2.5 py-1 border rounded-full font-mono text-[12px] font-bold shadow-sm ${badgeColors}`}>
      Note globale : {formatScoreOn5(score)} / 5
    </span>
  )
}

// ── COMPOSANT PRINCIPAL : LISTE DES SOUMISSIONS ENSEIGNANT ───────────────────
export default function TeacherSubmissions() {
  const { user } = useAuthStore()

  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ['teacherSubmissions'],
    queryFn: () => getSubmissions(),
    enabled: !!user && user.role === 'TEACHER',
  })

  // Squelette de chargement épuré
  if (isLoading) {
    return (
      <div className="animate-fade-in space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Mes évaluations</h1>
          <div className="h-4 w-48 bg-slate-bg border border-slate-3/30 rounded animate-pulse mt-1" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-white rounded-card border border-slate-3/60 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in space-y-6">

      {/* En-tête de section */}
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Mes évaluations</h1>
        <p className="text-slate-custom text-[13px] font-medium mt-0.5">
          Historique détaillé des {submissions.length} fiche{submissions.length !== 1 ? 's' : ''} d'évaluation anonyme{submissions.length !== 1 ? 's' : ''} reçue{submissions.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* État vide si aucun retour */}
      {submissions.length === 0 ? (
        <div className="bg-white rounded-card border border-slate-3/50 p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-slate-bg border border-slate-3/60 text-slate-custom flex items-center justify-center mb-3">
            <Inbox size={20} />
          </div>
          <h2 className="font-display text-base font-bold text-navy mb-1">Aucune fiche enregistrée</h2>
          <p className="text-slate-custom text-[13px] font-medium max-w-sm leading-relaxed">
            Les formulaires d'audit pédagogique remplis par vos étudiants s'afficheront chronologiquement dans ce flux dès leur validation.
          </p>
        </div>
      ) : (

        /* Flux des évaluations */
        <div className="space-y-4">
          {submissions.map((sub: EvaluationSubmission) => (
            <div key={sub.id} className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 sm:p-6 hover:border-slate-300 transition-colors">

              {/* Top Bar de la soumission */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
                <div className="min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-1">
                    <h2 className="font-bold text-navy text-[15px] tracking-tight">{sub.course_name}</h2>
                    <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-bg border border-slate-3/60 font-mono text-[10px] font-bold text-slate-custom rounded">
                      {sub.course_code}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-slate-custom">
                    <span className="flex items-center gap-1 text-slate-2">
                      <Bookmark size={13} />
                      {sub.campaign_title}
                    </span>
                    <span className="hidden sm:inline text-slate-3/60">•</span>
                    <span className="flex items-center gap-1 text-slate-2">
                      <Calendar size={13} />
                      Soumis le {fmtDateTime(sub.submitted_at)}
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 self-start sm:self-auto">
                  <ScorePill score={sub.global_score} />
                </div>
              </div>

              {/* Liste des critères internes */}
              {sub.responses.length > 0 && (
                <div className="border-t border-slate-3/20 pt-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-3">
                    <ClipboardList size={13} className="text-brand-primary" />
                    <span>Détail analytique par critère</span>
                  </div>

                  <div className="bg-slate-bg/30 border border-slate-3/20 rounded-input divide-y divide-slate-3/20 px-3 sm:px-4">
                    {sub.responses.map(r => (
                      <div key={r.id} className="flex flex-col sm:flex-row sm:items-center py-2.5 gap-2 sm:gap-4 justify-between">

                        {/* Infos critère */}
                        <div className="flex items-baseline gap-2 min-w-0 flex-1">
                          <span className="w-24 text-[10.5px] font-bold text-slate-2 uppercase tracking-wide flex-shrink-0 truncate">
                            {CATEGORY_LABELS[r.criteria_category] ?? r.criteria_category}
                          </span>
                          <p className="text-[12.5px] font-medium text-navy truncate">
                            {r.criteria_name}
                          </p>
                        </div>

                        {/* Jauge Matricielle de Score et indicateur */}
                        <div className="flex items-center gap-3 self-end sm:self-auto">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(n => {
                              const isActive = n <= r.score
                              return (
                                <span
                                  key={n}
                                  className={`w-3.5 h-1.5 rounded-sm transition-colors ${
                                    isActive ? 'bg-brand-primary' : 'bg-slate-3/30'
                                  }`}
                                />
                              )
                            })}
                          </div>

                          <div className="text-[12px] font-bold font-mono text-navy w-8 text-right flex-shrink-0">
                            {r.score} / 5
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ))}
        </div>
      )}
    </div>
  )
}