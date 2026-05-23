import { Check, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function EvalSuccess() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-bg/30 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white border border-slate-3/50 rounded-card p-10 w-full max-w-sm text-center shadow-sm flex flex-col items-center">

        {/* Conteneur d'icône Success moderne */}
        <div className="w-14 h-14 bg-emerald-50 text-success border border-emerald-100 rounded-input flex items-center justify-center mb-5 shadow-sm">
          <Check size={24} strokeWidth={2.5} />
        </div>

        <h1 className="font-display text-xl font-bold text-navy mb-2">
          Évaluation transmise
        </h1>

        <p className="text-slate-custom text-[13px] font-medium leading-relaxed mb-6">
          Merci pour votre contribution. Vos réponses ont été traitées et agrégées de manière totalement anonyme pour participer à l'optimisation des maquettes pédagogiques.
        </p>

        {/* Bouton de retour à l'espace étudiant */}
        <button
          onClick={() => navigate('/student/courses')}
          className="w-full py-2 mb-6 text-[13px] font-semibold border border-slate-3/60 text-slate-custom hover:bg-slate-bg rounded-input transition-colors shadow-sm"
        >
          Retourner à mes cours
        </button>

        {/* Badge de réassurance finale */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-bg border border-slate-3/40 rounded-full text-[11px] font-bold text-slate-2">
          <ShieldCheck size={12} className="text-brand-primary" />
          <span>Anonymat strict garanti</span>
        </div>

      </div>
    </div>
  )
}