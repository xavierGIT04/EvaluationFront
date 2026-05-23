import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Search, Building2 } from 'lucide-react'
import { getDepartments } from '@/services/syncService'
import type { Department } from '@/types'

export default function DepartmentList() {
  const [search, setSearch] = useState('')

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ['departments', search],
    queryFn: () => getDepartments({ search: search || undefined }),
  })

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Départements</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {departments.length} département{departments.length !== 1 ? 's' : ''} configuré{departments.length !== 1 ? 's' : ''} au sein de l'établissement
          </p>
        </div>
      </div>

      {/* ── Barre de recherche modernisée ─────────────────────────────────── */}
      <div className="relative max-w-sm">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-slate-2">
          <Search size={16} />
        </div>
        <input
          type="text"
          className="w-full text-[13px] ps-9 pe-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors shadow-sm"
          placeholder="Rechercher un département (nom ou code)..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Tableau des Départements ──────────────────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="space-y-0">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-14 border-b border-slate-3/60 animate-pulse bg-slate-bg/40" />
            ))}
          </div>
        ) : departments.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <Building2 size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-lg font-semibold text-navy mb-1">Aucun département trouvé</h2>
            <p className="text-slate-custom text-[13.5px]">
              Modifiez vos critères de recherche ou vérifiez la synchronisation des structures avec l'ERP.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-5 py-3.5">Nom du département</th>
                <th className="px-5 py-3.5">Code</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5 text-right">Statut</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {departments.map((d: Department) => (
                <tr key={d.id} className="hover:bg-slate-bg/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-brand-primary/10 text-brand-primary flex items-center justify-center flex-shrink-0 border border-brand-primary/20">
                        <span className="font-bold text-[11px] font-mono uppercase">
                          {d.code.substring(0, 2)}
                        </span>
                      </div>
                      <div className="font-medium text-navy">{d.name}</div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-mono text-[11.5px] bg-slate-bg border border-slate-3/60 px-2 py-0.5 rounded text-slate-custom font-semibold">
                      {d.code}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-2 italic max-w-xs truncate">
                    {d.description || "Aucune description fournie"}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {d.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-emerald-50 text-success border border-emerald-100">
                        Opérationnel
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-red-50 text-danger border border-red-100">
                        Inactif
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}