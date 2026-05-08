import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { getMyEvaluableCourses, getCriteria, submitEvaluation } from '@/services/evalService'
import type { EvaluableCourse, EvaluationCriteria, SubmitEvaluationPayload } from '@/types'
import { useNavigate } from 'react-router-dom'

// ── Modal d'évaluation ────────────────────────────────────────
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
            toast.success('Évaluation soumise avec succès !')
            qc.invalidateQueries({ queryKey: ['myEvaluableCourses'] })
            onSuccess()
            onClose()
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { detail?: string } } })
                ?.response?.data?.detail
            toast.error(msg ?? 'Erreur lors de la soumission')
        },
    })

    const activeCriteria = criteria.filter(c => c.is_active)
    const filled = Object.keys(scores).length
    const total = activeCriteria.length

    function handleSubmit() {
        if (filled < total) {
            toast.error(`Notez tous les critères (${filled}/${total})`)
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[20px] shadow-card w-full max-w-[680px] max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="bg-navy px-9 py-7 relative overflow-hidden rounded-t-[20px]">
                    <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-gold/20 pointer-events-none" />
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="font-display text-xl font-bold text-white mb-1">{course.course_name}</h2>
                            <p className="text-[12px] text-slate-2">
                                {course.course_code} · {course.teacher_name} · {course.semester_name}
                            </p>
                        </div>
                        <button onClick={onClose} className="text-slate-2 hover:text-white text-xl">✕</button>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-gold/15 border border-gold/30 rounded-full text-[11px] text-gold-2 font-medium">
            🔒 Évaluation 100% anonyme
          </span>
                    <div className="mt-4">
                        <div className="flex justify-between text-[12px] text-slate-2 mb-1.5">
                            <span>Progression</span>
                            <span>{filled} / {total} critères</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-gold to-gold-2 rounded-full transition-all duration-300"
                                style={{ width: `${total ? (filled / total) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Critères */}
                <div className="p-9">
                    {activeCriteria.map(c => (
                        <div key={c.id} className="py-4 border-b border-cream-2 last:border-0">
                            <div className="flex items-start justify-between mb-1">
                                <div className="text-[14px] font-semibold text-navy">
                                    {c.name}
                                </div>
                                <span className="text-[11px] text-slate-3 font-normal ml-2 whitespace-nowrap">
                  {parseFloat(c.weight)}%
                </span>
                            </div>
                            {c.description && (
                                <div className="text-[12px] text-slate-custom mb-3">{c.description}</div>
                            )}
                            <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map(n => (
                                    <button
                                        key={n}
                                        onClick={() => setScores(s => ({ ...s, [c.id]: n }))}
                                        className={`text-[26px] transition-all duration-100 ${
                                            (scores[c.id] ?? 0) >= n
                                                ? 'text-gold scale-110'
                                                : 'text-cream-2 hover:text-gold-2'
                                        }`}
                                    >
                                        ★
                                    </button>
                                ))}
                                {scores[c.id] && (
                                    <span className="ml-2 text-[13px] text-slate-custom self-center">
                    {scores[c.id]}/5
                  </span>
                                )}
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-3 mt-1 px-0.5">
                                <span>Très insuffisant</span>
                                <span>Excellent</span>
                            </div>
                        </div>
                    ))}

                    <div className="mt-6">
                        <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                            Commentaire libre (optionnel)
                        </label>
                        <textarea
                            className="input-base min-h-[80px]"
                            placeholder="Partagez vos impressions…"
                            value={comment}
                            onChange={e => setComment(e.target.value)}
                        />
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button className="flex-1 btn-outline-style justify-center py-3" onClick={onClose}>
                            Annuler
                        </button>
                        <button
                            className="flex-1 btn-gold-style justify-center py-3"
                            onClick={handleSubmit}
                            disabled={isPending || filled < total}
                        >
                            {isPending ? 'Envoi…' : `✓ Soumettre (${filled}/${total})`}
                        </button>
                    </div>

                    <p className="text-center text-[11px] text-slate-3 mt-4">
                        🔒 Votre identité ne peut pas être retrouvée · RGPD
                    </p>
                </div>
            </div>
        </div>
    )
}

// ── Page principale ───────────────────────────────────────────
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
        // Les critères sont stables — on peut les cacher longtemps
        staleTime: 10 * 60_000,
    })

    const isLoading = loadingCourses || loadingCriteria

    const pending = courses?.filter(c => !c.already_submitted) ?? []
    const done    = courses?.filter(c => c.already_submitted)  ?? []

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1 className="font-display text-2xl font-bold text-navy">Mes cours à évaluer</h1>
                <p className="text-slate-custom text-[13px] mt-1">
                    Campagnes d'évaluation actives · Réponses 100% anonymes
                </p>
            </div>

            {isLoading && (
                <div className="grid gap-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-white rounded-card border border-cream-2 animate-pulse" />
                    ))}
                </div>
            )}

            {!isLoading && courses?.length === 0 && (
                <div className="bg-white rounded-card border border-cream-2 p-12 text-center">
                    <div className="text-4xl mb-4">📭</div>
                    <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun cours à évaluer</h2>
                    <p className="text-slate-custom text-sm">
                        Aucune campagne d'évaluation active pour vos cours actuellement.
                    </p>
                </div>
            )}

            {/* Cours en attente */}
            {pending.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-[13px] font-semibold text-slate-custom uppercase tracking-wider mb-3">
                        En attente · {pending.length} cours
                    </h2>
                    <div className="grid gap-3">
                        {pending.map(course => (
                            <div
                                key={`${course.campaign_id}-${course.course_id}`}
                                className="bg-white rounded-card border border-cream-2 shadow-sm p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer"
                                onClick={() => setSelectedCourse(course)}
                            >
                                <div className="w-11 h-11 bg-gold/10 rounded-[10px] flex items-center justify-center text-xl flex-shrink-0">
                                    📝
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-navy text-[14px] truncate">{course.course_name}</div>
                                    <div className="text-[12px] text-slate-custom mt-0.5">
                                        {course.course_code} · {course.teacher_name}
                                    </div>
                                    <div className="text-[11px] text-slate-3 mt-0.5">{course.semester_name}</div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className="badge-warn">En attente</span>
                                    <button
                                        className="btn-gold-style py-1.5 px-3 text-[12px]"
                                        onClick={() => navigate(`/student/eval/${course.campaign_id}/${course.course_id}`)}
                                    >
                                        Évaluer →
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Cours déjà évalués */}
            {done.length > 0 && (
                <div>
                    <h2 className="text-[13px] font-semibold text-slate-custom uppercase tracking-wider mb-3">
                        Complétés · {done.length} cours
                    </h2>
                    <div className="grid gap-3">
                        {done.map(course => (
                            <div
                                key={`${course.campaign_id}-${course.course_id}`}
                                className="bg-white rounded-card border border-cream-2 p-5 flex items-center gap-4 opacity-70"
                            >
                                <div className="w-11 h-11 bg-green-50 rounded-[10px] flex items-center justify-center text-xl flex-shrink-0">
                                    ✅
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-navy text-[14px] truncate">{course.course_name}</div>
                                    <div className="text-[12px] text-slate-custom mt-0.5">
                                        {course.course_code} · {course.teacher_name}
                                    </div>
                                </div>
                                <span className="badge-ok flex-shrink-0">Soumis</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Modal d'évaluation */}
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