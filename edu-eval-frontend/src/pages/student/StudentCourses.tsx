import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { getMyEvaluableCourses, getCriteria, submitEvaluation } from '@/services/evalService'
import type { EvaluableCourse, EvaluationCriteria, SubmitEvaluationPayload } from '@/types'
import { useNavigate } from 'react-router-dom'
import { Check, UserCheck, X, ShieldCheck, Inbox, ArrowRight } from 'lucide-react'

// ── 1. MODAL D'ÉVALUATION (SOUS-COMPOSANT) ───────────────────────────────────
interface EvalModalProps {
    course: EvaluableCourse
    criteria: EvaluationCriteria[]
    onClose: () => void
    onSuccess: () => void
}

function EvalModal({ course, criteria, onClose, onSuccess }: EvalModalProps) {
    const [scores, setScores] = useState<Record<string, number>>({})
    const [comment, setComment] = useState('')
    const qc = useQueryClient()

    const { mutate: submit, isPending } = useMutation({
        mutationFn: (payload: SubmitEvaluationPayload) => submitEvaluation(payload),
        onSuccess: () => {
            toast.success('Votre évaluation a été transmise avec succès')
            qc.invalidateQueries({ queryKey: ['myEvaluableCourses'] })
            onSuccess()
            onClose()
        },
        // Remplacement de borderColor par onError
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            toast.error(msg ?? 'Erreur lors de la soumission de vos réponses')
        },
    })

    const activeCriteria = criteria.filter(c => c.is_active)
    const filled = Object.keys(scores).length
    const total = activeCriteria.length

    function handleSubmit() {
        if (filled < total) {
            toast.error(`Veuillez évaluer tous les critères requis (${filled}/${total})`)
            return
        }
        const payload: SubmitEvaluationPayload = {
            campaign_id: course.campaign_id,
            course_id: course.course_id,
            responses: activeCriteria.map(c => ({
                criteria_id: c.id,
                score: scores[c.id],
                comment: comment || undefined,
            })),
        }
        submit(payload)
    }

    return (
      <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-card border border-slate-3/60 shadow-lg w-full max-w-[660px] max-h-[90vh] flex flex-col overflow-hidden">

              {/* En-tête Modal */}
              <div className="bg-navy px-6 py-5 sm:px-8 relative overflow-hidden flex-shrink-0">
                  <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex justify-between items-start relative z-10">
                      <div>
                          <h2 className="font-display text-lg font-bold text-white tracking-tight">{course.course_name}</h2>
                          <p className="text-[12px] font-medium text-slate-2/80 mt-0.5">
                              {course.course_code} · Dirigé par {course.teacher_name} · {course.semester_name}
                          </p>
                      </div>
                      <button
                        onClick={onClose}
                        className="text-slate-2 hover:text-white transition-colors p-1 rounded-input hover:bg-white/5"
                      >
                          <X size={18} />
                      </button>
                  </div>

                  <div className="mt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-primary">
                          <ShieldCheck size={13} className="text-emerald-400" />
                          <span className="text-slate-2">Formulaire d'évaluation 100% anonyme</span>
                      </div>

                      {/* Progression */}
                      <div className="flex items-center gap-3 min-w-[160px]">
                          <div className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand-primary rounded-full transition-all duration-300"
                                style={{ width: `${total ? (filled / total) * 100 : 0}%` }}
                              />
                          </div>
                          <span className="text-[11px] font-mono font-bold text-white whitespace-nowrap">
                {filled}/{total} critères
              </span>
                      </div>
                  </div>
              </div>

              {/* Corps de la Modal - Défilement interne des critères */}
              <div className="p-6 sm:p-8 overflow-y-auto space-y-5 custom-scrollbar">
                  <div className="divide-y divide-slate-3/20">
                      {activeCriteria.map(c => (
                        <div key={c.id} className="py-4 first:pt-0 last:pb-0">
                            <div className="flex items-start justify-between gap-4 mb-1">
                                <h4 className="text-[13.5px] font-bold text-navy leading-snug">{c.name}</h4>
                                <span className="font-mono text-[10px] font-bold text-slate-custom bg-slate-bg border border-slate-3/40 px-1.5 py-0.5 rounded-sm">
                    Poids : {parseFloat(c.weight)}%
                  </span>
                            </div>

                            {c.description && (
                              <p className="text-[12px] text-slate-custom font-medium mb-3">{c.description}</p>
                            )}

                            {/* Sélecteur Matriciel Linéaire de Notes */}
                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map(n => {
                                    const isSelected = scores[c.id] === n
                                    const isPassed = (scores[c.id] ?? 0) >= n
                                    return (
                                      <button
                                        key={n}
                                        type="button"
                                        onClick={() => setScores(s => ({ ...s, [c.id]: n }))}
                                        className={`w-8.5 h-8.5 text-[12.5px] font-bold font-mono rounded-input border transition-all flex items-center justify-center ${
                                          isSelected
                                            ? 'bg-brand-primary text-white border-brand-primary shadow-sm scale-105'
                                            : isPassed
                                              ? 'bg-blue-50/50 text-brand-primary border-brand-primary/30'
                                              : 'bg-white text-slate-custom border-slate-3/60 hover:border-slate-400 hover:bg-slate-bg/40'
                                        }`}
                                      >
                                          {n}
                                      </button>
                                    )
                                })}
                                {scores[c.id] && (
                                  <span className="ml-2 text-[11.5px] font-bold text-navy bg-slate-bg px-2 py-0.5 rounded border border-slate-3/30">
                      Note : {scores[c.id]}/5
                    </span>
                                )}
                            </div>
                        </div>
                      ))}
                  </div>

                  {/* Commentaire Libre */}
                  <div className="pt-3 border-t border-slate-3/20">
                      <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
                          Observations ou suggestions libres (Optionnel)
                      </label>
                      <textarea
                        className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors min-h-[80px] placeholder:text-slate-2 resize-y"
                        placeholder="Précisez ici vos remarques éventuelles sur ce module d'enseignement..."
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                      />
                  </div>
              </div>

              {/* Pied de la Modal */}
              <div className="p-4 sm:p-6 bg-slate-bg/40 border-t border-slate-3/40 flex flex-col sm:flex-row gap-3 flex-shrink-0">
                  <button
                    type="button"
                    className="flex-1 py-2 text-[13px] font-medium border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors order-2 sm:order-1"
                    onClick={onClose}
                  >
                      Annuler
                  </button>
                  <button
                    type="button"
                    className="flex-1 py-2 text-[13px] font-semibold bg-brand-primary hover:bg-brand-hover text-white rounded-input flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 order-1 sm:order-2"
                    onClick={handleSubmit}
                    disabled={isPending || filled < total}
                  >
                      {isPending ? 'Transmission…' : `Confirmer l'envoi (${filled}/${total})`}
                  </button>
              </div>
          </div>
      </div>
    )
}

// ── 2. PAGE PRINCIPALE : LISTE DES COURS ÉTUDIANT ────────────────────────────
export default function StudentCourses() {
    const navigate = useNavigate()
    const [selectedCourse, setSelectedCourse] = useState<EvaluableCourse | null>(null)

    const { data: courses, isLoading: loadingCourses } = useQuery({
        queryKey: ['myEvaluableCourses'],
        queryFn: getMyEvaluableCourses,
    })

    const { data: criteria = [], isLoading: loadingCriteria } = useQuery({
        queryKey: ['evaluationCriteria'],
        queryFn: getCriteria,
        staleTime: 10 * 60_000,
    })

    const isLoading = loadingCourses || loadingCriteria

    const pending = courses?.filter(c => !c.already_submitted) ?? []
    const done    = courses?.filter(c => c.already_submitted)  ?? []

    return (
      <div className="animate-fade-in space-y-6">

          {/* En-tête de page */}
          <div>
              <h1 className="font-display text-2xl font-bold text-navy">Mes cours à évaluer</h1>
              <p className="text-slate-custom text-[13px] font-medium mt-0.5">
                  Campagnes d'évaluation académiques actives · Réponses chiffrées anonymes
              </p>
          </div>

          {/* Squelette de chargement unifié */}
          {isLoading && (
            <div className="grid gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-24 bg-white rounded-card border border-slate-3/60 animate-pulse" />
                ))}
            </div>
          )}

          {/* État vide si aucun cours */}
          {!isLoading && courses?.length === 0 && (
            <div className="bg-white rounded-card border border-slate-3/50 p-12 text-center flex flex-col items-center justify-center shadow-sm">
                <div className="w-12 h-12 rounded-full bg-slate-bg border border-slate-3/60 text-slate-custom flex items-center justify-center mb-3">
                    <Inbox size={20} />
                </div>
                <h2 className="font-display text-base font-bold text-navy mb-1">Aucune fiche en attente</h2>
                <p className="text-slate-custom text-[13px] font-medium max-w-sm leading-relaxed">
                    Il n'y a aucune campagne d'audit ou d'évaluation active pour vos modules d'enseignement pour le semestre en cours.
                </p>
            </div>
          )}

          {/* Section 1 : Cours en attente d'évaluation */}
          {!isLoading && pending.length > 0 && (
            <div>
                <h2 className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>En attente de retour ({pending.length})</span>
                </h2>

                <div className="grid gap-3">
                    {pending.map(course => (
                      <div
                        key={`${course.campaign_id}-${course.course_id}`}
                        className="bg-white rounded-card border border-slate-3/60 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-primary/40 hover:shadow-md transition-all cursor-pointer group"
                        onClick={() => setSelectedCourse(course)}
                      >
                          <div className="flex items-center gap-4 min-w-0">
                              <div className="w-10 h-10 rounded-input bg-brand-primary/10 text-brand-primary border border-brand-primary/10 flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
                                  <UserCheck size={18} />
                              </div>
                              <div className="min-w-0">
                                  <h3 className="font-bold text-navy text-[14px] truncate group-hover:text-brand-primary transition-colors">
                                      {course.course_name}
                                  </h3>
                                  <p className="text-[12px] font-medium text-slate-custom truncate mt-0.5">
                                      {course.course_code} · {course.teacher_name}
                                  </p>
                                  <p className="text-[11px] font-semibold text-slate-2 mt-0.5">{course.semester_name}</p>
                              </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-3/10 flex-shrink-0">
                  <span className="px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-warning rounded-full text-[11px] font-bold">
                    À remplir
                  </span>
                              <button
                                type="button"
                                className="py-1.5 px-3 text-[12px] font-semibold bg-brand-primary hover:bg-brand-hover text-white rounded-input flex items-center gap-1 shadow-sm transition-colors"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    navigate(`/student/eval/${course.campaign_id}/${course.course_id}`)
                                }}
                              >
                                  <span>Évaluer</span>
                                  <ArrowRight size={13} />
                              </button>
                          </div>
                      </div>
                    ))}
                </div>
            </div>
          )}

          {/* Section 2 : Cours déjà évalués (Historique archivé) */}
          {!isLoading && done.length > 0 && (
            <div className="pt-2">
                <h2 className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Formulaires complétés ({done.length})</span>
                </h2>

                <div className="grid gap-3">
                    {done.map(course => (
                      <div
                        key={`${course.campaign_id}-${course.course_id}`}
                        className="bg-slate-bg/40 rounded-card border border-slate-3/40 p-4 sm:p-5 flex items-center justify-between gap-4 opacity-75"
                      >
                          <div className="flex items-center gap-4 min-w-0">
                              <div className="w-10 h-10 rounded-input bg-emerald-50 text-success border border-emerald-100 flex items-center justify-center flex-shrink-0">
                                  <Check size={18} strokeWidth={2.5} />
                              </div>
                              <div className="min-w-0">
                                  <h3 className="font-semibold text-navy text-[14px] truncate">{course.course_name}</h3>
                                  <p className="text-[12px] font-medium text-slate-custom truncate mt-0.5">
                                      {course.course_code} · {course.teacher_name}
                                  </p>
                              </div>
                          </div>
                          <span className="px-2.5 py-0.5 bg-emerald-50 border border-emerald-100 text-success rounded-full text-[11px] font-bold flex-shrink-0">
                  Archivé anonyme
                </span>
                      </div>
                    ))}
                </div>
            </div>
          )}

          {/* Modal d'évaluation contextuelle */}
          {selectedCourse && (
            <EvalModal
              course={selectedCourse}
              criteria={criteria}
              onClose={() => setSelectedCourse(null)}
              onSuccess={() => setSelectedCourse(null)}
            />
          )}
      </div>
    )
}