import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Search, Users } from 'lucide-react'
import { getTeachers } from '@/services/syncService'
import type { Teacher } from '@/types'

export default function TeacherList() {
  const [search, setSearch] = useState('')

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers', search],
    queryFn: () => getTeachers({ search: search || undefined }),
  })

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Enseignants</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {teachers.length} enseignant{teachers.length !== 1 ? 's' : ''} enregistré{teachers.length !== 1 ? 's' : ''} au registre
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
          placeholder="Rechercher un enseignant (nom, matricule...)"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Tableau des Enseignants ───────────────────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="space-y-0">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-14 border-b border-slate-3/60 animate-pulse bg-slate-bg/40" />
            ))}
          </div>
        ) : teachers.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <Users size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-lg font-semibold text-navy mb-1">Aucun enseignant trouvé</h2>
            <p className="text-slate-custom text-[13.5px]">
              Modifiez vos critères de recherche ou synchronisez la base avec les données de l'ERP.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-5 py-3.5">Nom & Prénom</th>
                <th className="px-5 py-3.5">Matricule</th>
                <th className="px-5 py-3.5">Département</th>
                <th className="px-5 py-3.5">Grade / Spécialité</th>
                <th className="px-5 py-3.5 text-right">Statut</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {teachers.map((t: Teacher) => (
                <tr key={t.id} className="hover:bg-slate-bg/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      {/* Avatar corporate unifié aux tons du projet */}
                      <div className="w-8 h-8 rounded-full bg-blue-50 text-brand-primary border border-brand-primary/10 flex items-center justify-center text-[11px] font-bold uppercase flex-shrink-0">
                        {t.first_name?.[0] || ''}{t.last_name?.[0] || ''}
                      </div>
                      <div className="truncate max-w-[200px]">
                        <div className="font-semibold text-navy truncate">{t.full_name}</div>
                        <div className="text-[11px] text-slate-2 truncate">{t.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono text-[12px] font-medium text-slate-custom">
                    {t.matricule}
                  </td>
                  <td className="px-5 py-3 text-slate-custom font-medium">
                    {t.department_name}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col">
                      <span className="font-semibold text-navy">{t.grade || 'N/A'}</span>
                      {t.specialty && (
                        <span className="text-[11px] text-slate-2 font-medium mt-0.5">{t.specialty}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {t.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-emerald-50 text-success border border-emerald-100">
                        Actif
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