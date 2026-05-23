export default function PageLoader() {
  return (
    <div className="min-h-screen bg-slate-bg flex items-center justify-center animate-fade-in">
      <div className="text-center flex flex-col items-center">
        {/* Logo modernisé avec l'indicateur bleu vertical */}
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2.5 h-6 bg-brand-primary rounded-full inline-block animate-pulse"></span>
          <div className="font-display text-3xl font-black text-navy tracking-tight">
            EvalPro
          </div>
        </div>

        {/* Points de chargement harmonisés avec les bleus de la marque */}
        <div className="flex gap-1.5 justify-center">
          {[0, 1, 2].map(i => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-brand-primary/40 animate-bounce"
              style={{
                animationDelay: `${i * 0.15}s`,
                animationDuration: '0.8s'
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
