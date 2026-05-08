import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getCourses } from '@/services/syncService'
import type { Course } from '@/types'

export default function CourseList() {
    const [search, setSearch] = useState('')

    const { data: courses = [], isLoading } = useQuery({
        queryKey: ['courses', search],
        queryFn: () => getCourses({ search: search || undefined }),
    })

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Cours</h1>
                    <p className="text-slate-custom text-[13px] mt-1">
                        {courses.length} cours enregistré{courses.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="mb-4">
                <input
                    className="input-base max-w-sm"
                    placeholder="Rechercher un cours…"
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
                ) : courses.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl mb-4">📖</div>
                        <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun cours trouvé</h2>
                        <p className="text-slate-custom text-sm">Modifiez votre recherche ou importez des données ERP.</p>
                    </div>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                        <tr className="border-b border-cream-2 bg-cream/60">
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Cours</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Enseignant</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Département</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Semestre</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Niveau</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Crédits</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Statut</th>
                        </tr>
                        </thead>
                        <tbody>
                        {courses.map((c: Course) => (
                            <tr key={c.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="font-medium text-navy">{c.name}</div>
                                    <div className="text-[11px] text-slate-3 font-mono">{c.code}</div>
                                </td>
                                <td className="px-5 py-3 text-slate-custom">{c.teacher_name}</td>
                                <td className="px-5 py-3 text-slate-custom">{c.department_name}</td>
                                <td className="px-5 py-3 text-slate-custom">{c.semester_name}</td>
                                <td className="px-5 py-3">
                                    <span className="badge-navy">{c.level}</span>
                                </td>
                                <td className="px-5 py-3 text-slate-custom text-center">{c.credit}</td>
                                <td className="px-5 py-3">
                                    {c.is_active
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