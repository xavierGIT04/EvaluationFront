export default function EvalSuccess() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center bg-white p-14 rounded-[20px] shadow-card max-w-sm">
        <div className="text-5xl mb-5">✅</div>
        <h1 className="font-display text-2xl font-bold text-navy mb-3">Évaluation envoyée</h1>
        <p className="text-slate-custom text-[13.5px] leading-relaxed mb-6">
          Merci pour votre retour. Votre évaluation anonyme contribue à l'amélioration de la qualité pédagogique.
        </p>
        <p className="text-[11px] text-slate-3 font-mono">SHA-256 · RGPD · Anonymat garanti</p>
      </div>
    </div>
  )
}
