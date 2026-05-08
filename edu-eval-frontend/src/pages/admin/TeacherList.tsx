import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getTeachers } from '@/services/syncService' // Assurez-vous que cette fonction existe
import type { Teacher } from '@/types'

export default function TeacherList() {
    const [search, setSearch] = useState('')

    const { data: teachers = [], isLoading } = useQuery({
        queryKey: ['teachers', search],
        queryFn: () => getTeachers({ search: search || undefined }),
    })

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Enseignants</h1>
                    <p className="text-slate-custom text-[13px] mt-1">
                        {teachers.length} enseignant{teachers.length !== 1 ? 's' : ''} enregistré{teachers.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Barre de recherche */}
            <div className="mb-4">
                <input
                    className="input-base max-w-sm"
                    placeholder="Rechercher un enseignant (nom, matricule...)"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Tableau */}
            <div className="bg-white rounded-card border border-cream-2 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="space-y-0">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-14 border-b border-cream-2 animate-pulse bg-cream/40" />
                        ))}
                    </div>
                ) : teachers.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl mb-4">👨‍🏫</div>
                        <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun enseignant trouvé</h2>
                        <p className="text-slate-custom text-sm">Modifiez votre recherche ou vérifiez la synchronisation ERP.</p>
                    </div>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                        <tr className="border-b border-cream-2 bg-cream/60">
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Nom & Prénom</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Matricule</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Département</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Grade / Spécialité</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Statut</th>
                        </tr>
                        </thead>
                        <tbody>
                        {teachers.map((t: Teacher) => (
                            <tr key={t.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gold/20 to-gold/40 flex items-center justify-center text-[10px] font-bold text-gold-2 flex-shrink-0">
                                            {t.first_name[0]}{t.last_name[0]}
                                        </div>
                                        <div>
                                            <div className="font-medium text-navy">{t.full_name}</div>
                                            <div className="text-[11px] text-slate-3">{t.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-3 text-slate-custom font-mono text-[12px]">{t.matricule}</td>
                                <td className="px-5 py-3 text-slate-custom">{t.department_name}</td>
                                <td className="px-5 py-3">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="font-medium text-navy">{t.grade || 'N/A'}</span>
                                        <span className="text-[11px] text-slate-3">{t.specialty}</span>
                                    </div>
                                </td>
                                <td className="px-5 py-3">
                                    {t.is_active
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