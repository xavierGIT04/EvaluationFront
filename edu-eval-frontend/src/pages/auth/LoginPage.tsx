import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useLogin } from '@/hooks/useAuth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const { mutate: doLogin, isPending } = useLogin()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password) { toast.error('Remplissez tous les champs'); return }
    doLogin({ email, password }, {
      onSuccess: () => navigate('/login/otp', { state: { email } }),
    })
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
          { icon: '🎯', title: 'Évaluations anonymes', sub: 'Chiffrement AES-256 · RGPD' },
          { icon: '🤖', title: 'IA & Clustering', sub: 'Détection biais · Recommandations' },
          { icon: '📊', title: 'Dashboards interactifs', sub: 'Heatmaps · Radars · Tendances' },
        ].map(f => (
          <div key={f.title} className="flex items-start gap-3.5 mb-6">
            <div className="w-9 h-9 rounded-lg bg-gold/15 flex items-center justify-center text-base flex-shrink-0">{f.icon}</div>
            <div>
              <div className="text-[13.5px] font-semibold text-white">{f.title}</div>
              <div className="text-[12px] text-slate-2">{f.sub}</div>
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
              />
              <div className="text-right mt-1.5">
                <span className="text-[12px] text-gold font-medium cursor-pointer hover:text-gold-2">Mot de passe oublié ?</span>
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

          <p className="text-center mt-5 text-[12px] text-slate-custom">
            Étudiant ?{' '}
            <span className="text-gold font-medium cursor-pointer hover:text-gold-2">
              Utilisez votre lien d'évaluation →
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
