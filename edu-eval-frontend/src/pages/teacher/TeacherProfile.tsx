import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { getSubmissions } from '@/services/evalService'
import { formatScoreOn5, scoreColor, scoreBgColor } from '@/lib/utils'
import type { EvaluationSubmission } from '@/types'

function ScoreBadge({ score }: { score: string }) {
  const n = parseFloat(score)
  const on5 = (n / 100) * 5
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        scoreBgColor(on5)
      } ${scoreColor(on5)}`}
    >
      {formatScoreOn5(score)}/5
    </span>
  )
}

function CategoryBar({
                       label,
                       count,
                       avgScore,
                     }: {
  label: string
  count: number
  avgScore: number
}) {
  const pct = Math.min(100, (avgScore / 100) * 100)
  return (
    <div className="mb-3">
      <div className="flex justify-between text-[12px] mb-1">
        <span className="text-slate-custom">{label}</span>
        <span className={`font-semibold ${scoreColor((avgScore / 100) * 5)}`}>
          {formatScoreOn5(avgScore.toString())}/5 · {count} éval.
        </span>
      </div>
      <div className="h-2 bg-cream-2 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-navy to-navy-3 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function TeacherProfile() {
  const { user } = useAuthStore()

  // Le backend filtre automatiquement les soumissions pour l'enseignant connecté
  const { data: submissions = [], isLoading } = useQuery({
    queryKey: ['teacherSubmissions'],
    queryFn: () => getSubmissions(),
    enabled: !!user && user.role === 'TEACHER',
  })

  // Calcul des statistiques depuis les soumissions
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

  // Grouper les réponses par catégorie pour radar synthétique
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
    PEDAGOGY:     'Pédagogie',
    CONTENT:      'Contenu du cours',
    BEHAVIOR:     'Comportement',
    AVAILABILITY: 'Disponibilité',
    ORGANIZATION: 'Organisation',
  }

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="h-32 bg-white rounded-card border border-cream-2 animate-pulse mb-4" />
        <div className="h-48 bg-white rounded-card border border-cream-2 animate-pulse" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Mon profil pédagogique</h1>
        <p className="text-slate-custom text-[13px] mt-1">
          Synthèse de vos évaluations étudiantes
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <div className="text-[11.5px] text-slate-custom mb-1">Score moyen global</div>
          <div className="font-display text-3xl font-bold text-navy">
            {totalSubmissions > 0 ? formatScoreOn5(avgGlobalScore.toString()) : '—'}
            <span className="text-[16px] text-slate-3">/5</span>
          </div>
        </div>
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <div className="text-[11.5px] text-slate-custom mb-1">Évaluations reçues</div>
          <div className="font-display text-3xl font-bold text-navy">{totalSubmissions}</div>
        </div>
        <div className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
          <div className="text-[11.5px] text-slate-custom mb-1">Cours évalués</div>
          <div className="font-display text-3xl font-bold text-navy">
            {Object.keys(byCourse).length}
          </div>
        </div>
      </div>

      {totalSubmissions === 0 && (
        <div className="bg-white rounded-card border border-cream-2 p-12 text-center">
          <div className="text-4xl mb-4">📊</div>
          <h2 className="font-display text-lg font-semibold text-navy mb-2">
            Aucune évaluation disponible
          </h2>
          <p className="text-slate-custom text-sm">
            Vos évaluations apparaîtront ici dès que des étudiants auront soumis leurs réponses.
          </p>
        </div>
      )}

      {totalSubmissions > 0 && (
        <div className="grid grid-cols-2 gap-5">
          {/* Scores par catégorie */}
          <div className="bg-white rounded-card border border-cream-2 shadow-sm p-6">
            <h2 className="font-display text-[15px] font-semibold text-navy mb-5">
              Scores par critère
            </h2>
            {Object.entries(byCategory).map(([cat, data]) => (
              <CategoryBar
                key={cat}
                label={categoryLabels[cat] ?? cat}
                count={data.count}
                avgScore={data.total / data.count}
              />
            ))}
          </div>

          {/* Détail par cours */}
          <div className="bg-white rounded-card border border-cream-2 shadow-sm p-6">
            <h2 className="font-display text-[15px] font-semibold text-navy mb-5">
              Détail par cours
            </h2>
            <div className="space-y-3">
              {Object.entries(byCourse).map(([_courseId, subs]) => {
                const first = subs[0]
                const avg =
                  subs.reduce((a, s) => a + parseFloat(s.global_score), 0) / subs.length
                return (
                  <div
                    key={_courseId}
                    className="flex items-center justify-between py-2.5 border-b border-cream-2 last:border-0"
                  >
                    <div>
                      <div className="text-[13px] font-medium text-navy">{first.course_name}</div>
                      <div className="text-[11px] text-slate-3">
                        {first.course_code} · {subs.length} éval.
                      </div>
                    </div>
                    <ScoreBadge score={avg.toString()} />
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