import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getSemesters, getActiveSemester } from '@/services/syncService' // On importe les deux
import type { AcademicSemester } from '@/types'

export default function SemesterList() {
  const [search, setSearch] = useState('')
  const [onlyActive, setOnlyActive] = useState(false)

  const { data: semesters = [], isLoading } = useQuery<AcademicSemester[]>({
    queryKey: ['semesters', onlyActive],
    queryFn: async () => {
      if (onlyActive) {
        const res = await getActiveSemester()
        // Sinon on renvoie un tableau vide []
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
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Semestres Académiques</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {onlyActive ? 'Semestres actifs uniquement' : 'Tous les semestres'}
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={onlyActive}
              onChange={() => setOnlyActive(!onlyActive)}
            />
            <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
            <span className="ml-3 text-[12px] font-semibold text-navy">
                            Actifs uniquement
                        </span>
          </label>
        </div>
      </div>

      <div className="mb-4">
        <input
          className="input-base max-w-sm"
          placeholder="Rechercher..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-card border border-cream-2 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4">
            <div className="h-8 bg-cream/40 animate-pulse rounded" />
            <div className="h-8 bg-cream/40 animate-pulse rounded" />
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead>
            <tr className="border-b border-cream-2 bg-cream/60">
              <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px]">Semestre</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px]">Année</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px]">Dates</th>
              <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px]">Statut</th>
            </tr>
            </thead>
            <tbody>
            {filteredSemesters.map((s: AcademicSemester) => (
              <tr key={s.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                <td className="px-5 py-3 font-bold text-navy uppercase">{s.name}</td>
                <td className="px-5 py-3 text-slate-custom">{s.academic_year}</td>
                <td className="px-5 py-3 text-slate-custom">
                  {formatDate(s.start_date)} — {formatDate(s.end_date)}
                </td>
                <td className="px-5 py-3">
                  {s.is_active ? (
                    <span className="badge-ok">Actif</span>
                  ) : (
                    <span className="text-slate-3 bg-slate-100 px-2 py-0.5 rounded">Archivé</span>
                  )}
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