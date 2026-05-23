import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { getSubmissions } from '@/services/evalService'
import { formatScoreOn5 } from '@/lib/utils'
import type { EvaluationSubmission } from '@/types'
import { Award, Layers, CheckCircle2, Inbox, BarChart3, GraduationCap } from 'lucide-react'

// ── Badge de Score Élégant & Sémantique ──────────────────────────────────────
function ScoreBadge({ score }: { score: string }) {
  const n = parseFloat(score)
  const on5 = (n / 100) * 5

  // Choix des couleurs selon la charte Tech Blue & Sémantique
  let badgeColors = 'bg-slate-bg border-slate-3/40 text-slate-custom'
  if (on5 >= 4.0) badgeColors = 'bg-emerald-50 text-success border-emerald-200'
  else if (on5 >= 2.5) badgeColors = 'bg-amber-50 text-warning border-amber-200'
  else if (on5 > 0) badgeColors = 'bg-red-50 text-danger border-red-200'

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 border rounded-full font-mono text-[11.5px] font-bold ${badgeColors}`}>
      {formatScoreOn5(score)} / 5
    </span>
  )
}

// ── Barre de Catégorie Horizontale ───────────────────────────────────────────
function CategoryBar({ label, count, avgScore }: { label: string; count: number; avgScore: number }) {
  const pct = Math.min(100, (avgScore / 100) * 100)
  const on5 = (avgScore / 100) * 5

  let textScoreColor = 'text-slate-custom'
  if (on5 >= 4.0) textScoreColor = 'text-success'
  else if (on5 >= 2.5) textScoreColor = 'text-warning'

  return (
    <div className="group">
      <div className="flex justify-between items-center text-[12px] font-medium mb-1.5">
        <span className="text-slate-custom">{label}</span>
        <span className={`font-bold font-mono ${textScoreColor}`}>
          {formatScoreOn5(avgScore.toString())} / 5 <span className="text-slate-2 font-normal font-sans">({count} éval.)</span>
        </span>
      </div>
      <div className="h-2 bg-slate-bg border border-slate-3/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-primary rounded-full transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

// ── COMPOSANT PRINCIPAL : PROFIL ENSEIGNANT ──────────────────────────────────
export default function TeacherProfile() {
  const { user } = useAuthStore()

  // Le backend filtre automatiquement les soumissions pour l'enseignant connecté
  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ['teacherSubmissions'],
    queryFn: () => getSubmissions(),
    enabled: !!user && user.role === 'TEACHER',
  })

  const totalSubmissions = submissions.length

  const avgGlobalScore =
    totalSubmissions > 0
      ? submissions.reduce((acc, s) => acc + parseFloat(s.global_score), 0) / totalSubmissions
      : 0

  // Grouper par cours
  const byCourse = submissions.reduce<Record<string, EvaluationSubmission[]>>((acc, s) => {
    const key = s.course
    if (!acc[key]) acc[key] = []
    acc[key].push(s)
    return acc
  }, {})

  // Grouper les réponses par catégorie pour les indicateurs horizontaux
  const byCategory = submissions
    .flatMap(s => s.responses)
    .reduce<Record<string, { total: number; count: number }>>((acc, r) => {
      const cat = r.criteria_category
      if (!acc[cat]) acc[cat] = { total: 0, count: 0 }
      acc[cat].total += r.score * 20 // ramener /5 → /100
      acc[cat].count++
      return acc
    }, {})

  const categoryLabels: Record<string, string> = {
    PEDAGOGY:     'Pédagogie & Approche',
    CONTENT:      'Contenu & Clarté du cours',
    BEHAVIOR:     'Posture & Échanges',
    AVAILABILITY: 'Disponibilité & Accompagnement',
    ORGANIZATION: 'Organisation & Rythme',
  }

  // Squelette de chargement épuré
  if (isLoading) {
    return (
      <div className="animate-fade-in space-y-6">
        <div className="h-20 bg-slate-bg/40 border border-slate-3/60 rounded-card animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-card border border-slate-3/60 animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-white rounded-card border border-slate-3/60 animate-pulse" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in space-y-6">

      {/* En-tête de section */}
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Mon profil pédagogique</h1>
        <p className="text-slate-custom text-[13px] font-medium mt-0.5">
          Indicateurs de performance et synthèse consolidée de vos évaluations étudiantes
        </p>
      </div>

      {/* Cartes KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

        {/* Score Moyen */}
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-input bg-brand-primary/10 text-brand-primary flex items-center justify-center flex-shrink-0 border border-brand-primary/5">
            <Award size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-0.5">Moyenne Globale</div>
            <div className="font-display text-2xl font-bold text-navy leading-none flex items-baseline">
              {totalSubmissions > 0 ? formatScoreOn5(avgGlobalScore.toString()) : '—'}
              <span className="text-[13px] font-bold text-slate-2 ml-0.5">/ 5</span>
            </div>
          </div>
        </div>

        {/* Total Évaluations */}
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-input bg-emerald-50 text-success flex items-center justify-center flex-shrink-0 border border-emerald-100">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-0.5">Fiches Remplies</div>
            <div className="font-display text-2xl font-bold text-navy leading-none">
              {totalSubmissions} <span className="text-[12px] font-semibold text-slate-2">soumission{totalSubmissions > 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Unités de Cours */}
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex items-center gap-4 sm:col-span-2 lg:col-span-1">
          <div className="w-10 h-10 rounded-input bg-slate-bg border border-slate-3/50 text-slate-custom flex items-center justify-center flex-shrink-0">
            <Layers size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-0.5">Modules Évalués</div>
            <div className="font-display text-2xl font-bold text-navy leading-none">
              {Object.keys(byCourse).length} <span className="text-[12px] font-semibold text-slate-2">cours distinct{Object.keys(byCourse).length > 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

      </div>

      {/* État vide si aucune évaluation */}
      {totalSubmissions === 0 && (
        <div className="bg-white rounded-card border border-slate-3/50 p-12 text-center flex flex-col items-center justify-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-slate-bg border border-slate-3/60 text-slate-custom flex items-center justify-center mb-3">
            <Inbox size={20} />
          </div>
          <h2 className="font-display text-base font-bold text-navy mb-1">Données analytiques absentes</h2>
          <p className="text-slate-custom text-[13px] font-medium max-w-sm leading-relaxed">
            Vos indicateurs de performance se synchroniseront automatiquement dès la clôture des campagnes et la soumission des fiches par les étudiants.
          </p>
        </div>
      )}

      {/* Graphiques et listes si données existantes */}
      {totalSubmissions > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Section Gauche : Scores détaillés par axe de critères */}
          <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 size={15} className="text-brand-primary" />
                <h2 className="font-display text-[14.5px] font-bold text-navy">
                  Analyse Factorielle par Axe
                </h2>
              </div>
              <p className="text-[11px] font-medium text-slate-2 mb-5">Performance moyenne ventilée par pilier de notation</p>
            </div>

            <div className="space-y-4.5 my-auto">
              {Object.entries(byCategory).map(([cat, data]) => (
                <CategoryBar
                  key={cat}
                  label={categoryLabels[cat] ?? cat}
                  count={data.count}
                  avgScore={data.total / data.count}
                />
              ))}
            </div>
          </div>

          {/* Section Droite : Liste et scores par Unités d'Enseignement */}
          <div className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-1">
              <GraduationCap size={16} className="text-navy" />
              <h2 className="font-display text-[14.5px] font-bold text-navy">
                Détail Opérationnel par Module
              </h2>
            </div>
            <p className="text-[11px] font-medium text-slate-2 mb-4">Moyennes synthétiques consolidées par enseignement</p>

            <div className="divide-y divide-slate-3/20 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
              {Object.entries(byCourse).map(([_courseId, subs]) => {
                const first = subs[0]
                const avg = subs.reduce((a, s) => a + parseFloat(s.global_score), 0) / subs.length

                return (
                  <div
                    key={_courseId}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-4"
                  >
                    <div className="min-w-0">
                      <h3 className="text-[13.5px] font-bold text-navy truncate">{first.course_name}</h3>
                      <p className="text-[11.5px] font-medium text-slate-custom mt-0.5">
                        Code : {first.course_code} · <span className="text-slate-2 font-semibold">{subs.length} retour{subs.length > 1 ? 's' : ''}</span>
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <ScoreBadge score={avg.toString()} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}