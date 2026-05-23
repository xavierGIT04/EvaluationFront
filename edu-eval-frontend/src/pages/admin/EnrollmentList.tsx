import { useQuery } from '@tanstack/react-query'
import { useState, useMemo } from 'react'
import { Search, UserCheck, Calendar } from 'lucide-react'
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
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Inscriptions</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {filteredEnrollments.length} inscription{filteredEnrollments.length !== 1 ? 's' : ''} répertoriée{filteredEnrollments.length !== 1 ? 's' : ''} au total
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
          placeholder="Rechercher un étudiant ou un cours..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Tableau des inscriptions ──────────────────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="space-y-0">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 border-b border-slate-3/60 animate-pulse bg-slate-bg/40" />
            ))}
          </div>
        ) : filteredEnrollments.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <UserCheck size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-lg font-semibold text-navy mb-1">Aucune inscription trouvée</h2>
            <p className="text-slate-custom text-[13.5px]">
              Ajustez vos critères de recherche ou validez les liaisons d'affectation sur l'ERP.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-5 py-3.5">Étudiant</th>
                <th className="px-5 py-3.5">Cours Affecté</th>
                <th className="px-5 py-3.5">Semestre</th>
                <th className="px-5 py-3.5">Date d'inscription</th>
                <th className="px-5 py-3.5 text-right">Statut</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {filteredEnrollments.map((e: Enrollment) => (
                <tr key={e.id} className="hover:bg-slate-bg/30 transition-colors">
                  <td className="px-5 py-4">
                    <div>
                      <div className="font-semibold text-navy">{e.student_name}</div>
                      <div className="text-[11px] text-slate-2 font-mono mt-0.5">{e.student_code}</div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div>
                      <div className="font-medium text-navy">{e.course_name}</div>
                      <div className="inline-flex text-[11px] font-mono font-semibold bg-slate-bg border border-slate-3/60 text-slate-custom px-1.5 py-0.5 rounded-sm mt-1">
                        {e.course_code}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-primary bg-blue-50 border border-brand-primary/10 px-2.5 py-0.5 rounded-full">
                      {e.semester_name}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-2 font-medium">
                    <div className="flex items-center gap-1.5 text-[12px]">
                      <Calendar size={13} className="text-slate-3/80" />
                      {formatDate(e.enrolled_at)}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {e.is_active ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-emerald-50 text-success border border-emerald-100">
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-red-50 text-danger border border-red-100">
                        Suspendu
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