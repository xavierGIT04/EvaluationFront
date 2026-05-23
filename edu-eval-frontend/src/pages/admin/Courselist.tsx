import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Search, BookOpen } from 'lucide-react'
import { getCourses } from '@/services/syncService'
import type { Course } from '@/types'

export default function CourseList() {
  const [search, setSearch] = useState('')

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses', search],
    queryFn: () => getCourses({ search: search || undefined }),
  })

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Gestion des Cours</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {courses.length} cours enregistré{courses.length !== 1 ? 's' : ''} au catalogue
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
          placeholder="Rechercher un cours par libellé ou code..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Tableau des Cours ─────────────────────────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="space-y-0">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-14 border-b border-slate-3/60 animate-pulse bg-slate-bg/40" />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <BookOpen size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-lg font-semibold text-navy mb-1">Aucun cours trouvé</h2>
            <p className="text-slate-custom text-[13.5px]">
              Ajustez vos mots-clés ou lancez une resynchronisation depuis les paramètres de l'ERP.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-5 py-3.5">Cours</th>
                <th className="px-5 py-3.5">Enseignant</th>
                <th className="px-5 py-3.5">Département</th>
                <th className="px-5 py-3.5">Semestre</th>
                <th className="px-5 py-3.5">Niveau</th>
                <th className="px-5 py-3.5 text-center">Crédits</th>
                <th className="px-5 py-3.5 text-right">Statut</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {courses.map((c: Course) => (
                <tr key={c.id} className="hover:bg-slate-bg/30 transition-colors">
                  <td className="px-5 py-3">
                    <div className="font-medium text-navy">{c.name}</div>
                    <div className="text-[11px] text-slate-2 font-mono mt-0.5">{c.code}</div>
                  </td>
                  <td className="px-5 py-3 text-slate-custom font-medium">{c.teacher_name}</td>
                  <td className="px-5 py-3 text-slate-custom">{c.department_name}</td>
                  <td className="px-5 py-3 text-slate-custom">{c.semester_name}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-slate-bg text-slate-custom border border-slate-3/60">
                      {c.level}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono font-semibold text-center text-navy">{c.credit}</td>
                  <td className="px-5 py-3 text-right">
                    {c.is_active ? (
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