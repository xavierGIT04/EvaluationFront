import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { ShieldAlert, ShieldCheck, ArrowLeft, Send, CheckCircle2 } from 'lucide-react'
import { getCriteria, submitEvaluation } from '@/services/evalService'
import type { SubmitEvaluationPayload } from '@/types'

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
      toast.error(msg ?? 'Erreur lors de la transmission de vos réponses')
    },
  })

  function handleSubmit() {
    if (!campaignId || !courseId) return
    if (filled < total) {
      toast.error(`Veuillez évaluer tous les critères requis (${filled}/${total})`)
      return
    }
    const payload: SubmitEvaluationPayload = {
      campaign_id: campaignId,
      course_id: courseId,
      responses: activeCriteria.map(c => ({
        criteria_id: c.id,
        score: scores[c.id],
        comment: comment || undefined,
      })),
    }
    submit(payload)
  }

  // ── État de chargement unifié ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-bg/30 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-3/30 border-b-brand-primary mb-3"></div>
        <p className="text-[13px] font-medium text-slate-custom">Chargement du questionnaire d'évaluation...</p>
      </div>
    )
  }

  // ── Paramètres manquants ou invalides ──────────────────────────────────
  if (!campaignId || !courseId) {
    return (
      <div className="min-h-screen bg-slate-bg/30 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-3/60 rounded-card p-8 w-full max-w-sm text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-danger flex items-center justify-center mx-auto mb-4 border border-red-100">
            <ShieldAlert size={22} />
          </div>
          <h2 className="font-display text-lg font-bold text-navy mb-1.5">Paramètres d'accès invalides</h2>
          <p className="text-slate-custom text-[13px] leading-relaxed mb-5">
            Ce formulaire doit être initialisé depuis votre liste de cours ou d'enseignements admissibles.
          </p>
          <button
            onClick={() => navigate('/student/courses')}
            className="w-full py-2 text-[13px] font-semibold bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors flex items-center justify-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Retourner à mes cours</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-bg/30 py-8 px-4 flex justify-center items-start animate-fade-in">
      <div className="bg-white rounded-card border border-slate-3/50 shadow-sm w-full max-w-[680px] overflow-hidden">

        {/* ── En-tête de la fiche d'évaluation ────────────────────────────── */}
        <div className="bg-navy px-6 py-6 sm:px-8 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-brand-primary/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="font-display text-xl font-bold text-white tracking-tight">Fiche d'Évaluation de l'Enseignement</h1>
              <p className="text-[12px] text-slate-2/80 font-medium mt-0.5">Espace d'audit et d'appréciation pédagogique</p>
            </div>
            <div className="font-display text-[15px] font-black tracking-wider text-white/30 uppercase hidden sm:block">EduEval</div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[11px] text-brand-primary font-bold">
            <ShieldCheck size={13} className="text-emerald-400" />
            <span className="text-slate-2">Protocole de chiffrement : Évaluation 100% anonyme</span>
          </div>

          {/* Jauge de progression */}
          <div className="mt-5 pt-3 border-t border-white/10">
            <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-2 mb-1.5">
              <span>Complétion des critères</span>
              <span>{filled} / {total} complétés</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-primary rounded-full transition-all duration-300"
                style={{ width: `${total ? (filled / total) * 100 : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* ── Liste des critères multicritères ───────────────────────────── */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="divide-y divide-slate-3/20">
            {activeCriteria.map(c => (
              <div key={c.id} className="py-5 first:pt-0 last:pb-0 animate-fade-in">
                <div className="flex items-start justify-between gap-4 mb-1">
                  <h3 className="text-[14px] font-bold text-navy leading-snug">{c.name}</h3>
                  <span className="inline-block px-1.5 py-0.5 bg-slate-bg border border-slate-3/60 font-mono text-[10px] font-bold text-slate-custom rounded-sm whitespace-nowrap">
                    Poids : {parseFloat(c.weight)}%
                  </span>
                </div>

                {c.description && (
                  <p className="text-[12.5px] font-medium text-slate-custom mb-3.5 leading-relaxed">{c.description}</p>
                )}

                {/* Sélecteur de notes matriciel linéaire (1 à 5) */}
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(n => {
                    const isSelected = scores[c.id] === n
                    const isPassed = (scores[c.id] ?? 0) >= n

                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setScores(s => ({ ...s, [c.id]: n }))}
                        className={`w-9 h-9 text-[13px] font-bold font-mono rounded-input border transition-all flex items-center justify-center ${
                          isSelected
                            ? 'bg-brand-primary text-white border-brand-primary shadow-sm scale-105'
                            : isPassed
                              ? 'bg-blue-50/50 text-brand-primary border-brand-primary/40'
                              : 'bg-white text-slate-custom border-slate-3/60 hover:border-slate-400 hover:bg-slate-bg/40'
                        }`}
                      >
                        {n}
                      </button>
                    )
                  })}

                  {scores[c.id] && (
                    <span className="ml-2 text-[12px] font-bold text-navy bg-slate-bg px-2 py-0.5 rounded border border-slate-3/30 animate-fade-in">
                      Note fixée : {scores[c.id]} / 5
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Champ d'expression libre */}
          <div className="pt-4 border-t border-slate-3/20">
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-2">
              Observations ou commentaires complémentaires (Optionnel)
            </label>
            <textarea
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors min-h-[90px] resize-y placeholder:text-slate-2"
              placeholder="Partagez vos remarques factuelles concernant la progression pédagogique, la clarté des supports ou la méthodologie..."
              value={comment}
              onChange={e => setComment(e.target.value)}
            />
          </div>

          {/* Actions du bas de page */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              className="flex-1 py-2.5 text-[13px] font-medium border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors order-2 sm:order-1"
              onClick={() => navigate('/student/courses')}
            >
              Interrompre
            </button>
            <button
              type="button"
              className="flex-1 py-2.5 text-[13px] font-semibold bg-brand-primary hover:bg-brand-hover text-white rounded-input flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-40 order-1 sm:order-2"
              onClick={handleSubmit}
              disabled={isPending || filled < total}
            >
              {isPending ? (
                <span>Transmission…</span>
              ) : (
                <>
                  <Send size={13} />
                  <span>Soumettre mon évaluation ({filled}/{total})</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-4 border-t border-slate-3/20 text-[11px] text-slate-2 font-medium">
            <CheckCircle2 size={12} className="text-emerald-500" />
            <span>Traitement conforme au réglement général sur la protection des données de l'établissement.</span>
          </div>
        </div>

      </div>
    </div>
  )
}