import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { X, Search, Shield, User, Trash2,   } from 'lucide-react'
import { getUsers, createUser, updateUser, deleteUser, type CreateUserPayload } from '@/services/userService'
import { getTeachers, getStudents } from '@/services/syncService'
import type { User as UserType, Role } from '@/types'
import { fmtDate } from '@/lib/utils'

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrateur',
  DIRECTOR: 'Directeur',
  TEACHER: 'Enseignant',
  STUDENT: 'Étudiant',
}

// Typage des badges selon la charte "Tech Blue & Clean"
const ROLE_BADGE_CLASSES: Record<Role, string> = {
  ADMIN: 'bg-red-50 text-danger border-red-100',
  DIRECTOR: 'bg-amber-50 text-warning border-amber-200',
  TEACHER: 'bg-blue-50 text-brand-primary border-brand-primary/10',
  STUDENT: 'bg-slate-bg text-navy border-slate-3/60',
}

interface UserModalProps {
  user?: UserType
  onClose: () => void
}

function UserModal({ user, onClose }: UserModalProps) {
  const qc = useQueryClient()
  const isEdit = !!user
  const [form, setForm] = useState<CreateUserPayload>({
    email: user?.email ?? '',
    password: '',
    role: user?.role ?? 'TEACHER',
    teacher_profile_id: user?.teacher_profile_id ?? undefined,
    student_profile_id: user?.student_profile_id ?? undefined,
    is_active: user?.is_active ?? true,
    is_verified: user?.is_verified ?? false,
  })

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => getTeachers(),
    enabled: form.role === 'TEACHER',
  })

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => getStudents(),
    enabled: form.role === 'STUDENT',
  })

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      isEdit ? updateUser(user!.id, payload) : createUser(payload),
    onSuccess: () => {
      toast.success(isEdit ? 'Utilisateur mis à jour avec succès' : 'Compte utilisateur créé')
      qc.invalidateQueries({ queryKey: ['users'] })
      onClose()
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.email) {
      toast.error('L\'adresse email est obligatoire')
      return
    }
    if (!isEdit && !form.password) {
      toast.error('Le mot de passe initial est requis')
      return
    }
    const payload = { ...form }
    if (isEdit && !payload.password) delete (payload as Partial<CreateUserPayload>).password
    mutate(payload)
  }

  return (
    <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-card shadow-xl border border-slate-3/60 w-full max-w-[520px] overflow-hidden animate-slide-up">
        <div className="px-6 py-4 border-b border-slate-3/60 flex items-center justify-between bg-slate-bg">
          <h2 className="font-display text-[16px] font-bold text-navy">
            {isEdit ? 'Modifier les accès de l\'utilisateur' : 'Créer un nouveau compte utilisateur'}
          </h2>
          <button onClick={onClose} className="text-slate-custom hover:text-navy p-1 rounded-full hover:bg-slate-3/20 transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">Identifiant Email *</label>
            <input
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="adresse@domaine.com"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
              Mot de passe {isEdit ? '(laisser vide pour conserver l\'actuel)' : '*'}
            </label>
            <input
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors font-mono"
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder={isEdit ? "••••••••" : "Définir un mot de passe sécurisé"}
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">Rôle & Habilitation *</label>
            <select
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
              value={form.role}
              onChange={e => setForm(f => ({ ...f, role: e.target.value as Role, teacher_profile_id: undefined, student_profile_id: undefined }))}
            >
              {(Object.keys(ROLE_LABELS) as Role[]).map(r => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>

          {/* Liaison de profil enseignant */}
          {form.role === 'TEACHER' && (
            <div className="animate-fade-in bg-slate-bg/40 p-3 rounded-input border border-slate-3/40">
              <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">Liaison Profil Enseignant *</label>
              <select
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
                value={form.teacher_profile_id ?? ''}
                onChange={e => setForm(f => ({ ...f, teacher_profile_id: e.target.value || undefined }))}
              >
                <option value="">-- Sélectionner l'enseignant correspondant --</option>
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.full_name} ({t.matricule})</option>
                ))}
              </select>
            </div>
          )}

          {/* Liaison de profil étudiant */}
          {form.role === 'STUDENT' && (
            <div className="animate-fade-in bg-slate-bg/40 p-3 rounded-input border border-slate-3/40">
              <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">Liaison Profil Étudiant *</label>
              <select
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
                value={form.student_profile_id ?? ''}
                onChange={e => setForm(f => ({ ...f, student_profile_id: e.target.value || undefined }))}
              >
                <option value="">-- Sélectionner l'étudiant correspondant --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.student_code})</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-6 select-none py-1">
            <label className="flex items-center gap-2 text-[13px] font-medium text-slate-custom cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                className="w-4 h-4 rounded text-brand-primary border-slate-3/60 focus:ring-brand-primary"
              />
              Compte actif
            </label>
            <label className="flex items-center gap-2 text-[13px] font-medium text-slate-custom cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_verified}
                onChange={e => setForm(f => ({ ...f, is_verified: e.target.checked }))}
                className="w-4 h-4 rounded text-brand-primary border-slate-3/60 focus:ring-brand-primary"
              />
              Email vérifié
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 text-[13px] font-medium border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 py-2 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors disabled:opacity-50"
            >
              {isPending ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer l\'utilisateur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function UserManagement() {
  const qc = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<UserType | undefined>()
  const [search, setSearch] = useState('')

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', search],
    queryFn: () => getUsers({ search: search || undefined }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      toast.info('Utilisateur révoqué du système')
      qc.invalidateQueries({ queryKey: ['users'] })
    },
  })

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Gestion des utilisateurs</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            {users.length} compte{users.length !== 1 ? 's' : ''} d'accès répertorié{users.length !== 1 ? 's' : ''} sur la plateforme
          </p>
        </div>
        <button
          onClick={() => { setEditing(undefined); setShowModal(true) }}
          className="py-1.5 px-4 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors shadow-sm"
        >
          + Nouvel utilisateur
        </button>
      </div>

      {/* ── Barre de recherche modernisée ─────────────────────────────────── */}
      <div className="relative max-w-sm">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-slate-2">
          <Search size={16} />
        </div>
        <input
          type="text"
          className="w-full text-[13px] ps-9 pe-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors shadow-sm"
          placeholder="Rechercher par email ou privilège…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* ── Tableau de l'annuaire des privilèges ──────────────────────────── */}
      <div className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-bg animate-pulse rounded-sm" />)}
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
              <Shield size={22} strokeWidth={1.5} />
            </div>
            <h2 className="font-display text-lg font-semibold text-navy mb-1">Aucun utilisateur trouvé</h2>
            <p className="text-slate-custom text-[13.5px]">
              Ajustez vos critères de filtrage ou ajoutez un nouveau profil d'autorisation d'accès.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px] text-left border-collapse">
              <thead>
              <tr className="border-b border-slate-3/60 bg-slate-bg/30 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-5 py-3.5">Email / Identifiant</th>
                <th className="px-5 py-3.5">Rôle de sécurité</th>
                <th className="px-5 py-3.5">Profil Associé</th>
                <th className="px-5 py-3.5">État du compte</th>
                <th className="px-5 py-3.5">Création</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {users.map((u: UserType) => (
                <tr key={u.id} className="hover:bg-slate-bg/30 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-navy">
                    {u.email}
                  </td>
                  <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${ROLE_BADGE_CLASSES[u.role]}`}>
                        {ROLE_LABELS[u.role]}
                      </span>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-custom">
                    <div className="flex items-center gap-1.5">
                      {(u.teacher_name || u.student_name) && <User size={13} className="text-slate-3" />}
                      <span className="truncate max-w-[150px]">{u.teacher_name ?? u.student_name ?? '—'}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {u.is_active ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-emerald-50 text-success border border-emerald-100">
                            Actif
                          </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-red-50 text-danger border border-red-100">
                            Inactif
                          </span>
                      )}
                      {u.is_verified && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-medium bg-blue-50 text-brand-primary border border-brand-primary/10">
                            Vérifié
                          </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-2">
                    {fmtDate(u.created_at)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          if (confirm(`Révoquer et supprimer définitivement le compte de ${u.email} ?`)) {
                            deleteMutation.mutate(u.id)
                          }
                        }}
                        className="p-1.5 text-danger hover:bg-red-50 border border-red-200/40 rounded-input transition-colors shadow-sm"
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal d'édition/création */}
      {showModal && (
          <UserModal user={editing} onClose={() => { setShowModal(false); setEditing(undefined) }} />
      )}
    </div>
  )
}