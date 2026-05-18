import { useState } from 'react'
import { toast } from 'sonner'
import { useLogin } from '@/hooks/useAuth'
import { LayoutDashboard, UserCheck } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { mutate: doLogin, isPending } = useLogin()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      toast.error('Remplissez tous les champs')
      return
    }
    // useLogin gère la navigation vers la bonne route selon le rôle
    doLogin({ email: email.trim(), password })
  }

  return (
    <div className="min-h-screen bg-navy flex">
      {/* Left — branding */}
      <div className="w-[44%] bg-navy-2 px-14 py-16 flex flex-col justify-center relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full border border-gold/15 pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full border border-gold/10 pointer-events-none" />
        <div className="font-display text-[40px] font-bold text-gold-2 mb-2">EvalPro</div>
        <p className="text-[15px] text-slate-2 leading-relaxed max-w-xs mb-10">
          Plateforme intelligente d'évaluation et d'analyse multicritère des enseignants.
        </p>
        {[
          { icon: UserCheck, title: 'Évaluations anonymes' },
          { icon: LayoutDashboard, title: 'Dashboards interactifs'},
        ].map(f => (
          <div key={f.title} className="flex items-start gap-4 mb-6 group cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gold/10 text-gold flex items-center justify-center flex-shrink-0 border border-gold/20 shadow-[0_0_15px_rgba(218,165,32,0.05)] transition-all duration-300 group-hover:bg-gold/20 group-hover:scale-105">
              <f.icon size={19} strokeWidth={1.75} className="transition-transform duration-300 group-hover:rotate-3" />
            </div>
            <div className="space-y-0.5 pt-0.5">
              <div className="text-[14px] font-medium tracking-wide text-zinc-100 transition-colors group-hover:text-white">
                {f.title}
              </div>
            </div>
          </div>

        ))}
      </div>

      {/* Right — form */}
      <div className="flex-1 bg-cream flex items-center justify-center p-10">
        <div className="bg-white rounded-[20px] p-11 w-full max-w-[420px] shadow-card">
          <h1 className="font-display text-2xl font-bold text-navy mb-1.5">Connexion</h1>
          <p className="text-[13px] text-slate-custom mb-7">Accédez à votre espace sécurisé</p>

          {/* Step indicator */}
          <div className="flex gap-2 mb-7">
            <div className="h-[3px] flex-1 rounded-full bg-gold" />
            <div className="h-[3px] flex-1 rounded-full bg-cream-2" />
            <div className="h-[3px] flex-1 rounded-full bg-cream-2" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-custom tracking-wider uppercase mb-1.5">
                Adresse universitaire
              </label>
              <input
                className="input-base"
                type="email"
                placeholder="prenom.nom@universite.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                disabled={isPending}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-custom tracking-wider uppercase mb-1.5">
                Mot de passe
              </label>
              <input
                className="input-base"
                type="password"
                placeholder="••••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={isPending}
              />
              <div className="text-right mt-1.5">
                <span className="text-[12px] text-gold font-medium cursor-pointer hover:text-gold-2">
                  Mot de passe oublié ?
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full btn-primary-style justify-center py-3 text-[14px]"
            >
              {isPending ? 'Connexion…' : 'Se connecter →'}
            </button>
          </form>

          <div className="flex items-center gap-2.5 my-5">
            <div className="flex-1 h-px bg-cream-2" />
            <span className="text-[12px] text-slate-3">ou</span>
            <div className="flex-1 h-px bg-cream-2" />
          </div>

        </div>
      </div>
    </div>
  )
}