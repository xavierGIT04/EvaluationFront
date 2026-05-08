import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getDepartments } from '@/services/syncService' // À vérifier dans vos services
import type { Department } from '@/types'

export default function DepartmentList() {
    const [search, setSearch] = useState('')

    const { data: departments = [], isLoading } = useQuery({
        queryKey: ['departments', search],
        queryFn: () => getDepartments({ search: search || undefined }),
    })

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Départements</h1>
                    <p className="text-slate-custom text-[13px] mt-1">
                        {departments.length} département{departments.length !== 1 ? 's' : ''} configuré{departments.length !== 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Barre de recherche */}
            <div className="mb-4">
                <input
                    className="input-base max-w-sm"
                    placeholder="Rechercher un département (nom ou code)..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Tableau */}
            <div className="bg-white rounded-card border border-cream-2 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="space-y-0">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-14 border-b border-cream-2 animate-pulse bg-cream/40" />
                        ))}
                    </div>
                ) : departments.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl mb-4">🏢</div>
                        <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun département trouvé</h2>
                        <p className="text-slate-custom text-sm">Vérifiez les données de synchronisation ERP.</p>
                    </div>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                        <tr className="border-b border-cream-2 bg-cream/60">
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Nom du département</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Code</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Description</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Statut</th>
                        </tr>
                        </thead>
                        <tbody>
                        {departments.map((d: Department) => (
                            <tr key={d.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                                <td className="px-5 py-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-navy/5 flex items-center justify-center text-navy flex-shrink-0">
                                            <span className="font-bold text-[11px]">{d.code.substring(0, 2)}</span>
                                        </div>
                                        <div className="font-medium text-navy">{d.name}</div>
                                    </div>
                                </td>
                                <td className="px-5 py-3">
                                        <span className="font-mono text-[12px] bg-slate-100 px-2 py-0.5 rounded text-slate-custom">
                                            {d.code}
                                        </span>
                                </td>
                                <td className="px-5 py-3 text-slate-3 italic max-w-xs truncate">
                                    {d.description || "Aucune description fournie"}
                                </td>
                                <td className="px-5 py-3">
                                    {d.is_active
                                        ? <span className="badge-ok">Opérationnel</span>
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