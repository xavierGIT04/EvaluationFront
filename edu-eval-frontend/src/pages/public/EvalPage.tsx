import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getEvalForm, submitEval } from '@/services/evalService'
import { useState } from 'react'
import { toast } from 'sonner'
import type { CriterionScore } from '@/types'

export default function EvalPage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const [scores, setScores] = useState<Record<number, number>>({})
  const [comment, setComment] = useState('')

  const { data: form, isLoading, isError, error } = useQuery({
    queryKey: ['evalForm', token],
    queryFn: () => getEvalForm(token!),
    enabled: !!token,
    retry: false,
  })

  const { mutate: submit, isPending } = useMutation({
    mutationFn: (payload: { scores: CriterionScore[]; comment?: string }) =>
      submitEval({ token: token!, ...payload }),
    onSuccess: () => navigate('/eval/success'),
    onError: () => toast.error('Erreur lors de la soumission'),
  })

  // Gestion token expiré (410) ou déjà utilisé (409)
  if (isError) {
    const status = (error as { response?: { status: number } }).response?.status
    if (status === 410) return (
      <EvalCenter>
        <div className="text-4xl mb-4">⏰</div>
        <h2 className="font-display text-xl font-bold text-navy mb-2">Lien expiré</h2>
        <p className="text-slate-custom text-sm">Ce lien d'évaluation a expiré. Contactez votre enseignant.</p>
      </EvalCenter>
    )
    if (status === 409) return (
      <EvalCenter>
        <div className="text-4xl mb-4">✅</div>
        <h2 className="font-display text-xl font-bold text-navy mb-2">Déjà soumis</h2>
        <p className="text-slate-custom text-sm">Vous avez déjà évalué ce cours. Merci pour votre retour.</p>
      </EvalCenter>
    )
  }

  if (isLoading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="animate-pulse text-slate-custom">Chargement du formulaire…</div>
    </div>
  )

  const filled = Object.keys(scores).length
  const total = form?.criteria.length ?? 0

  function handleSubmit() {
    if (filled < total) { toast.error(`Notez tous les critères (${filled}/${total})`); return }
    const criterionScores: CriterionScore[] = Object.entries(scores).map(([id, score]) => ({
      criterionId: Number(id),
      criterionKey: form!.criteria.find(c => c.id === Number(id))?.key ?? '',
      score,
    }))
    submit({ scores: criterionScores, comment: comment || undefined })
  }

  return (
    <div className="min-h-screen bg-cream py-10 px-4 flex justify-center">
      <div className="bg-white rounded-[20px] shadow-card w-full max-w-[680px] overflow-hidden">
        {/* Header */}
        <div className="bg-navy px-9 py-7 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-gold/20 pointer-events-none" />
          <div className="flex justify-between items-start">
            <div>
              <h1 className="font-display text-xl font-bold text-white mb-1">{form?.courseName}</h1>
              <p className="text-[12px] text-slate-2">{form?.semester}</p>
            </div>
            <span className="font-display text-2xl font-bold text-gold-2">EvalPro</span>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-gold/15 border border-gold/30 rounded-full text-[11px] text-gold-2 font-medium">
            🔒 Évaluation 100% anonyme · SHA-256
          </span>
          <div className="mt-4">
            <div className="flex justify-between text-[12px] text-slate-2 mb-1.5">
              <span>Progression</span><span>{filled} / {total} critères</span>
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
          {form?.criteria.map(c => (
            <div key={c.id} className="py-4 border-b border-cream-2 last:border-0">
              <div className="text-[14px] font-semibold text-navy mb-1">
                {c.name} <span className="text-[11px] text-slate-3 font-normal">({c.weight}%)</span>
              </div>
              <div className="text-[12px] text-slate-custom mb-3">{c.description}</div>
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
              </div>
              <div className="flex justify-between text-[10px] text-slate-3 mt-1 px-0.5">
                <span>Très insuffisant</span><span>Excellent</span>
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
            <button className="flex-1 btn-outline-style justify-center py-3">💾 Brouillon</button>
            <button
              className="flex-1 btn-gold-style justify-center py-3"
              onClick={handleSubmit}
              disabled={isPending}
            >
              {isPending ? 'Envoi…' : '✓ Soumettre'}
            </button>
          </div>
          <p className="text-center text-[11px] text-slate-3 mt-4">
            🔒 Votre identité ne peut pas être retrouvée · SHA-256 · RGPD
          </p>
        </div>
      </div>
    </div>
  )
}

function EvalCenter({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center bg-white p-14 rounded-[20px] shadow-card max-w-sm">
        {children}
      </div>
    </div>
  )
}
