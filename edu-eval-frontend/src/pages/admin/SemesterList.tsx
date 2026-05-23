import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Search, CalendarDays } from 'lucide-react'
import { getSemesters, getActiveSemester } from '@/services/syncService'
import type { AcademicSemester } from '@/types'

export default function SemesterList() {
  const [search, setSearch] = useState('')
  const [onlyActive, setOnlyActive] = useState(false)

  const { data: semesters = [], isLoading } = useQuery<AcademicSemester[]>({
    queryKey: ['semesters', onlyActive],
    queryFn: async () => {
      if (onlyActive) {
        const res = await getActiveSemester()
        return res ? [res] : []
      }
      return getSemesters()
    },
    staleTime: 2 * 60_000,
  })

  const filteredSemesters = semesters.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.academic_year.toLowerCase().includes(search.toLowerCase())
  )

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR')
  }

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header & Commutateur de Filtre ────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Semestres Académiques</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {onlyActive ? 'Périodes actives pour les campagnes en cours' : 'Historique et cycles configurés'}
          </p>
        </div>

        {/* Toggle Switch Modernisé */}
        <div className="flex items-center flex-shrink-0">
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={onlyActive}
              onChange={() => setOnlyActive(!onlyActive)}
            />
            <div className="w-10 h-5 bg-slate-3/60 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-3 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary"></div>
            <span className="ms-2.5 text-[12.5px] font-semibold text-navy">
              Actifs uniquement
            </span>
          </label>
        </div>
      </div>

      {/* ── Barre de recherche ─────────────────────────────────────────────── */}
      <div className="relative max-w-sm">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-slate-2">
          <Search size={16} />
        </div>
        <input
          type="text"
          className="w-full text-[13px] ps-9 pe-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors shadow-sm"
          placeholder="Rechercher par libellé ou année..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Tableau des Semestres ─────────────────────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-5 space-y-3">
            <div className="h-10 bg-slate-bg animate-pulse rounded-sm" />
            <div className="h-10 bg-slate-bg animate-pulse rounded-sm" />
          </div>
        ) : filteredSemesters.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <CalendarDays size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-lg font-semibold text-navy mb-1">Aucun semestre trouvé</h2>
            <p className="text-slate-custom text-[13.5px]">
              Aucune période ne correspond à vos filtres de recherche ou à la sélection d'activité actuelle.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-5 py-3.5">Semestre</th>
                <th className="px-5 py-3.5">Année Académique</th>
                <th className="px-5 py-3.5">Durée de la période</th>
                <th className="px-5 py-3.5 text-right">Statut</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {filteredSemesters.map((s: AcademicSemester) => (
                <tr key={s.id} className="hover:bg-slate-bg/30 transition-colors">
                  <td className="px-5 py-3.5 font-bold text-navy tracking-wide uppercase">
                    {s.name}
                  </td>
                  <td className="px-5 py-3.5 text-slate-custom font-medium">
                    {s.academic_year}
                  </td>
                  <td className="px-5 py-3.5 text-slate-2 font-medium">
                    {formatDate(s.start_date)} — {formatDate(s.end_date)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {s.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-emerald-50 text-success border border-emerald-100">
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-slate-bg text-slate-custom border border-slate-3/60">
                        Archivé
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