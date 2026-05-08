import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { getSubmissions } from '@/services/evalService'
import { formatScoreOn5, scoreColor, scoreBgColor, fmtDateTime } from '@/lib/utils'
import type { EvaluationSubmission } from '@/types'

const CATEGORY_LABELS: Record<string, string> = {
    PEDAGOGY:     'Pédagogie',
    CONTENT:      'Contenu',
    BEHAVIOR:     'Comportement',
    AVAILABILITY: 'Disponibilité',
    ORGANIZATION: 'Organisation',
}

function ScorePill({ score }: { score: string }) {
    const n = parseFloat(score)
    const on5 = (n / 100) * 5
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${scoreBgColor(on5)} ${scoreColor(on5)}`}>
      {formatScoreOn5(score)}/5
    </span>
    )
}

export default function TeacherSubmissions() {
    const { user } = useAuthStore()

    const { data: submissions = [], isLoading } = useQuery({
        queryKey: ['teacherSubmissions'],
        queryFn: () => getSubmissions(),
        enabled: !!user && user.role === 'TEACHER',
    })

    if (isLoading) {
        return (
            <div className="animate-fade-in">
                <h1 className="font-display text-2xl font-bold text-navy mb-6">Mes évaluations</h1>
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-card border border-cream-2 animate-pulse" />)}
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1 className="font-display text-2xl font-bold text-navy">Mes évaluations</h1>
                <p className="text-slate-custom text-[13px] mt-1">
                    {submissions.length} évaluation{submissions.length !== 1 ? 's' : ''} reçue{submissions.length !== 1 ? 's' : ''}
                </p>
            </div>

            {submissions.length === 0 ? (
                <div className="bg-white rounded-card border border-cream-2 p-12 text-center">
                    <div className="text-4xl mb-4">📋</div>
                    <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucune évaluation</h2>
                    <p className="text-slate-custom text-sm">Vos évaluations apparaîtront ici dès que des étudiants auront soumis leurs retours.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {submissions.map((sub: EvaluationSubmission) => (
                        <div key={sub.id} className="bg-white rounded-card border border-cream-2 shadow-sm p-6">
                            {/* Header */}
                            <div className="flex items-start justify-between gap-4 mb-4">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-semibold text-navy text-[15px]">{sub.course_name}</span>
                                        <span className="badge-navy text-[11px] font-mono">{sub.course_code}</span>
                                    </div>
                                    <div className="text-[12px] text-slate-custom">
                                        {sub.campaign_title} · Soumis le {fmtDateTime(sub.submitted_at)}
                                    </div>
                                </div>
                                <ScorePill score={sub.global_score} />
                            </div>

                            {/* Responses par critère */}
                            {sub.responses.length > 0 && (
                                <div className="border-t border-cream-2 pt-4">
                                    <div className="text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-3">
                                        Détail par critère
                                    </div>
                                    <div className="grid gap-2">
                                        {sub.responses.map(r => (
                                            <div key={r.id} className="flex items-center gap-3">
                                                <div className="w-28 text-[11px] text-slate-3 flex-shrink-0">
                                                    {CATEGORY_LABELS[r.criteria_category] ?? r.criteria_category}
                                                </div>
                                                <div className="text-[12px] text-slate-custom flex-1 truncate">{r.criteria_name}</div>
                                                <div className="flex gap-0.5 flex-shrink-0">
                                                    {[1, 2, 3, 4, 5].map(n => (
                                                        <span key={n} className={`text-[14px] ${n <= r.score ? 'text-gold' : 'text-cream-2'}`}>★</span>
                                                    ))}
                                                </div>
                                                <div className="text-[12px] font-semibold text-navy w-8 text-right flex-shrink-0">
                                                    {r.score}/5
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}