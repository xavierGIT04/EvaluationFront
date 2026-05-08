import { useQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { getEnrollments } from '@/services/syncService'
import type { Enrollment } from '@/types'

export default function EnrollmentList() {
    const [search, setSearch] = useState('')

    const { data: enrollments = [], isLoading } = useQuery<Enrollment[]>({
        queryKey: ['enrollments'],
        queryFn: () => getEnrollments(),
        staleTime: 5 * 60_000,
    })

    const filteredEnrollments = useMemo(() => {
        const s = search.toLowerCase()
        return enrollments.filter(e =>
            e.student_name.toLowerCase().includes(s) ||
            e.student_code.toLowerCase().includes(s) ||
            e.course_name.toLowerCase().includes(s) ||
            e.course_code.toLowerCase().includes(s)
        )
    }, [enrollments, search])

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR')
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Inscriptions</h1>
                    <p className="text-slate-custom text-[13px] mt-1">
                        {filteredEnrollments.length} inscription{filteredEnrollments.length !== 1 ? 's' : ''} répertoriée{filteredEnrollments.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Barre de recherche */}
            <div className="mb-4">
                <input
                    className="input-base max-w-sm"
                    placeholder="Chercher un étudiant ou un cours..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Tableau */}
            <div className="bg-white rounded-card border border-cream-2 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="space-y-0">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-16 border-b border-cream-2 animate-pulse bg-cream/40" />
                        ))}
                    </div>
                ) : filteredEnrollments.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl mb-4">📑</div>
                        <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucune inscription trouvée</h2>
                        <p className="text-slate-custom text-sm">Ajustez votre recherche ou vérifiez les données ERP.</p>
                    </div>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                        <tr className="border-b border-cream-2 bg-cream/60">
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Étudiant</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Cours</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Semestre</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Date d'inscription</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Statut</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredEnrollments.map((e: Enrollment) => (
                            <tr key={e.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                                <td className="px-5 py-4">
                                    <div>
                                        <div className="font-semibold text-navy">{e.student_name}</div>
                                        <div className="text-[11px] text-slate-3 font-mono">{e.student_code}</div>
                                    </div>
                                </td>
                                <td className="px-5 py-4">
                                    <div>
                                        <div className="font-medium text-slate-custom">{e.course_name}</div>
                                        <div className="text-[11px] bg-navy/5 text-navy px-1.5 py-0.5 rounded w-fit mt-1">
                                            {e.course_code}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-4">
                                        <span className="text-navy font-medium bg-blue-50 px-2 py-1 rounded">
                                            {e.semester_name}
                                        </span>
                                </td>
                                <td className="px-5 py-4 text-slate-3 text-[12px]">
                                    {formatDate(e.enrolled_at)}
                                </td>
                                <td className="px-5 py-4">
                                    {e.is_active
                                        ? <span className="badge-ok">Actif</span>
                                        : <span className="badge-danger">Suspendu</span>
                                    }
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}