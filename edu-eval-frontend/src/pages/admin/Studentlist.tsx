import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getStudents } from '@/services/syncService'
import type { Student } from '@/types'

export default function Studentlist() {
    const [search, setSearch] = useState('')

    const { data: students = [], isLoading } = useQuery({
        queryKey: ['students', search],
        queryFn: () => getStudents({ search: search || undefined }),
    })

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Étudiants</h1>
                    <p className="text-slate-custom text-[13px] mt-1">
                        {students.length} étudiant{students.length !== 1 ? 's' : ''} enregistré{students.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="mb-4">
                <input
                    className="input-base max-w-sm"
                    placeholder="Rechercher un étudiant…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-card border border-cream-2 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="space-y-0">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-14 border-b border-cream-2 animate-pulse bg-cream/40" />
                        ))}
                    </div>
                ) : students.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl mb-4">🎓</div>
                        <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun étudiant trouvé</h2>
                        <p className="text-slate-custom text-sm">Modifiez votre recherche ou importez des données ERP.</p>
                    </div>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                        <tr className="border-b border-cream-2 bg-cream/60">
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Nom</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Code</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Département</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Niveau</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Cohorte</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Statut</th>
                        </tr>
                        </thead>
                        <tbody>
                        {students.map((s: Student) => (
                            <tr key={s.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-[10px] font-bold text-blue-700 flex-shrink-0">
                                            {s.first_name[0]}{s.last_name[0]}
                                        </div>
                                        <div>
                                            <div className="font-medium text-navy">{s.full_name}</div>
                                            <div className="text-[11px] text-slate-3">{s.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-3 text-slate-custom font-mono text-[12px]">{s.student_code}</td>
                                <td className="px-5 py-3 text-slate-custom">{s.department_name}</td>
                                <td className="px-5 py-3">
                                    <span className="badge-navy">{s.level}</span>
                                </td>
                                <td className="px-5 py-3 text-slate-custom">{s.cohort}</td>
                                <td className="px-5 py-3">
                                    {s.is_active
                                        ? <span className="badge-ok">Actif</span>
                                        : <span className="badge-danger">Inactif</span>}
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