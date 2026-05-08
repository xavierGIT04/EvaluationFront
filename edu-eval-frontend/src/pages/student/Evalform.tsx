import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { getCriteria, submitEvaluation } from '@/services/evalService'
import type { SubmitEvaluationPayload } from '@/types'

/**
 * EvalForm — page d'évaluation pour l'espace étudiant.
 * Route : /student/eval/:campaignId/:courseId
 *
 * Reprend les critères actifs du backend et soumet via
 * POST /api/evaluations/submissions/
 */
export default function EvalForm() {
    const { campaignId, courseId } = useParams<{ campaignId: string; courseId: string }>()
    const navigate = useNavigate()
    const qc = useQueryClient()

    const [scores, setScores] = useState<Record<string, number>>({})
    const [comment, setComment] = useState('')

    const { data: criteria = [], isLoading } = useQuery({
        queryKey: ['evaluationCriteria'],
        queryFn: getCriteria,
        staleTime: 10 * 60_000,
    })

    const activeCriteria = criteria.filter(c => c.is_active)
    const filled = Object.keys(scores).length
    const total = activeCriteria.length

    const { mutate: submit, isPending } = useMutation({
        mutationFn: (payload: SubmitEvaluationPayload) => submitEvaluation(payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['myEvaluableCourses'] })
            navigate('/student/eval/success')
        },
        onError: (err: unknown) => {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            toast.error(msg ?? 'Erreur lors de la soumission')
        },
    })

    function handleSubmit() {
        if (!campaignId || !courseId) return
        if (filled < total) {
            toast.error(`Notez tous les critères (${filled}/${total})`)
            return
        }
        const payload: SubmitEvaluationPayload = {
            campaign_id: campaignId,
            course_id: courseId,
            responses: activeCriteria.map(c => ({
                criteria: c.id,
                score: scores[c.id],
                comment: comment || undefined,
            })),
        }
        submit(payload)
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-cream flex items-center justify-center">
                <div className="animate-pulse text-slate-custom">Chargement du formulaire…</div>
            </div>
        )
    }

    if (!campaignId || !courseId) {
        return (
            <div className="min-h-screen bg-cream flex items-center justify-center">
                <div className="text-center bg-white p-14 rounded-[20px] shadow-card max-w-sm">
                    <div className="text-4xl mb-4">⚠️</div>
                    <h2 className="font-display text-xl font-bold text-navy mb-2">Paramètres manquants</h2>
                    <p className="text-slate-custom text-sm">Accédez à ce formulaire via la liste de vos cours.</p>
                    <button onClick={() => navigate('/student/courses')} className="btn-primary-style mt-4">
                        Retour à mes cours
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-cream py-10 px-4 flex justify-center">
            <div className="bg-white rounded-[20px] shadow-card w-full max-w-[680px] overflow-hidden">
                {/* Header */}
                <div className="bg-navy px-9 py-7 relative overflow-hidden">
                    <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-gold/20 pointer-events-none" />
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="font-display text-xl font-bold text-white mb-1">Évaluation du cours</h1>
                            <p className="text-[12px] text-slate-2">Formulaire d'évaluation étudiant</p>
                        </div>
                        <span className="font-display text-2xl font-bold text-gold-2">EvalPro</span>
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

                {/* Criteria */}
                <div className="p-9">
                    {activeCriteria.map(c => (
                        <div key={c.id} className="py-4 border-b border-cream-2 last:border-0">
                            <div className="flex items-start justify-between mb-1">
                                <div className="text-[14px] font-semibold text-navy">{c.name}</div>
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
                                            (scores[c.id] ?? 0) >= n ? 'text-gold scale-110' : 'text-cream-2 hover:text-gold-2'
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
                        <button
                            className="flex-1 btn-outline-style justify-center py-3"
                            onClick={() => navigate('/student/courses')}
                        >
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