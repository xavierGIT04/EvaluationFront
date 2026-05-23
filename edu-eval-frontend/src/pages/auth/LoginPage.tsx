import { useState } from 'react'
import { toast } from 'sonner'
import { useLogin } from '@/hooks/useAuth'
import { LayoutDashboard, UserCheck, KeyRound, Sparkles } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { mutate: doLogin, isPending } = useLogin()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      toast.error('Veuillez remplir tous les champs obligatoires')
      return
    }
    doLogin({ email: email.trim(), password })
  }

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row animate-fade-in">

      {/* ── Section Gauche : Branding & Identité Visuelle ────────────────── */}
      <div className="md:w-[42%] bg-navy px-10 py-14 md:px-14 flex flex-col justify-center relative overflow-hidden flex-shrink-0">
        {/* Glows d'ambiance circulaires modernes "Tech Blue" */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-blue-400/5 blur-2xl pointer-events-none" />

        {/* Logo & Slogan */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-brand-primary flex items-center justify-center text-white shadow-lg shadow-brand-primary/20">
            <Sparkles size={15} />
          </div>
          <div className="font-display text-[26px] font-bold tracking-tight text-white">EduEval</div>
        </div>

        <p className="text-[14px] text-slate-2/90 leading-relaxed max-w-sm mb-12 font-medium">
          Plateforme centralisée d'évaluation académique, d'audit des enseignements et d'analyse de performance multicritère.
        </p>

        {/* Liste des features */}
        <div className="space-y-6">
          {[
            {
              icon: UserCheck,
              title: 'Évaluations anonymes',
              desc: 'Garantie de confidentialité complète pour les retours étudiants.'
            },
            {
              icon: LayoutDashboard,
              title: 'Analyses décisionnelles',
              desc: 'Visualisation des indicateurs clés et diagnostics assistés par IA.'
            },
          ].map(f => (
            <div key={f.title} className="flex items-start gap-4 group">
              <div className="w-9 h-9 rounded-input bg-white/5 text-brand-primary border border-white/10 flex items-center justify-center flex-shrink-0 shadow-sm transition-all duration-300 group-hover:bg-brand-primary/10 group-hover:border-brand-primary/30">
                <f.icon size={16} strokeWidth={2} />
              </div>
              <div className="space-y-0.5 pt-0.5">
                <div className="text-[13.5px] font-semibold text-white tracking-wide">
                  {f.title}
                </div>
                <div className="text-[12px] text-slate-2/70 font-medium max-w-[260px]">
                  {f.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Section Droite : Formulaire d'authentification sécurisé ───────── */}
      <div className="flex-1 bg-slate-bg/30 flex items-center justify-center p-6 sm:p-10">
        <div className="bg-white rounded-card border border-slate-3/50 p-8 sm:p-10 w-full max-w-[420px] shadow-sm">
          <h1 className="font-display text-2xl font-bold text-navy mb-1">Connexion</h1>
          <p className="text-[13px] font-medium text-slate-custom mb-6">Accédez à votre espace d'administration</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-custom tracking-wider uppercase mb-1.5">
                Adresse email universitaire
              </label>
              <input
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
                type="email"
                placeholder="prenom.nom@institution.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={isPending}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-custom tracking-wider uppercase mb-1.5">
                Mot de passe
              </label>
              <input
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors font-mono"
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={isPending}
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full mt-2 py-2.5 px-4 text-[13px] font-semibold bg-brand-primary hover:bg-brand-hover text-white rounded-input flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              <KeyRound size={14} />
              <span>{isPending ? 'Authentification…' : 'Se connecter au tableau de bord'}</span>
            </button>
          </form>

          {/* Séparateur minimaliste */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-3/40" />
            <span className="text-[11px] font-semibold text-slate-2 uppercase tracking-wider">Sécurité</span>
            <div className="flex-1 h-px bg-slate-3/40" />
          </div>

          <p className="text-[11.5px] text-center text-slate-2 font-medium leading-relaxed">
            Connexion protégée par jeton d'accès asymétrique. En cas de perte de vos accès, veuillez contacter la Direction du Numérique.
          </p>
        </div>
      </div>
    </div>
  )
}