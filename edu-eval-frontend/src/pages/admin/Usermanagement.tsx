import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { getUsers, createUser, updateUser, deleteUser, type CreateUserPayload } from '@/services/userService'
import { getTeachers, getStudents } from '@/services/syncService'
import type { User, Role } from '@/types'
import { fmtDate } from '@/lib/utils'

const ROLE_LABELS: Record<Role, string> = {
    ADMIN: 'Administrateur',
    DIRECTOR: 'Directeur',
    TEACHER: 'Enseignant',
    STUDENT: 'Étudiant',
}

const ROLE_BADGE: Record<Role, string> = {
    ADMIN: 'badge-danger',
    DIRECTOR: 'badge-warn',
    TEACHER: 'badge-info',
    STUDENT: 'badge-ok',
}

interface UserModalProps {
    user?: User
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
            isEdit
                ? updateUser(user!.id, payload)
                : createUser(payload),
        onSuccess: () => {
            toast.success(isEdit ? 'Utilisateur mis à jour' : 'Utilisateur créé')
            qc.invalidateQueries({ queryKey: ['users'] })
            onClose()
        },
    })

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!isEdit && !form.password) { toast.error('Mot de passe requis'); return }
        const payload = { ...form }
        if (isEdit && !payload.password) delete (payload as Partial<CreateUserPayload>).password
        mutate(payload)
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[20px] shadow-card w-full max-w-[520px]">
                <div className="px-8 py-6 border-b border-cream-2 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-navy">
                        {isEdit ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
                    </h2>
                    <button onClick={onClose} className="text-slate-3 hover:text-navy">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="p-8 space-y-4">
                    <div>
                        <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">Email *</label>
                        <input className="input-base" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                    </div>
                    <div>
                        <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                            Mot de passe {isEdit ? '(laisser vide pour ne pas modifier)' : '*'}
                        </label>
                        <input className="input-base" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                    </div>
                    <div>
                        <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">Rôle *</label>
                        <select
                            className="input-base"
                            value={form.role}
                            onChange={e => setForm(f => ({ ...f, role: e.target.value as Role, teacher_profile_id: undefined, student_profile_id: undefined }))}
                        >
                            {(Object.keys(ROLE_LABELS) as Role[]).map(r => (
                                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                            ))}
                        </select>
                    </div>
                    {form.role === 'TEACHER' && (
                        <div>
                            <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">Profil enseignant *</label>
                            <select
                                className="input-base"
                                value={form.teacher_profile_id ?? ''}
                                onChange={e => setForm(f => ({ ...f, teacher_profile_id: e.target.value || undefined }))}
                            >
                                <option value="">-- Choisir un enseignant --</option>
                                {teachers.map(t => (
                                    <option key={t.id} value={t.id}>{t.full_name} ({t.matricule})</option>
                                ))}
                            </select>
                        </div>
                    )}
                    {form.role === 'STUDENT' && (
                        <div>
                            <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">Profil étudiant *</label>
                            <select
                                className="input-base"
                                value={form.student_profile_id ?? ''}
                                onChange={e => setForm(f => ({ ...f, student_profile_id: e.target.value || undefined }))}
                            >
                                <option value="">-- Choisir un étudiant --</option>
                                {students.map(s => (
                                    <option key={s.id} value={s.id}>{s.full_name} ({s.student_code})</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 text-[13px] text-slate-custom cursor-pointer">
                            <input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} />
                            Actif
                        </label>
                        <label className="flex items-center gap-2 text-[13px] text-slate-custom cursor-pointer">
                            <input type="checkbox" checked={form.is_verified} onChange={e => setForm(f => ({ ...f, is_verified: e.target.checked }))} />
                            Vérifié
                        </label>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="flex-1 btn-outline-style justify-center py-2.5">Annuler</button>
                        <button type="submit" disabled={isPending} className="flex-1 btn-primary-style justify-center py-2.5">
                            {isPending ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer'}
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
    const [editing, setEditing] = useState<User | undefined>()
    const [search, setSearch] = useState('')

    const { data: users = [], isLoading } = useQuery({
        queryKey: ['users', search],
        queryFn: () => getUsers({ search: search || undefined }),
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteUser(id),
        onSuccess: () => {
            toast.info('Utilisateur supprimé')
            qc.invalidateQueries({ queryKey: ['users'] })
        },
    })

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Gestion des utilisateurs</h1>
                    <p className="text-slate-custom text-[13px] mt-1">{users.length} compte{users.length !== 1 ? 's' : ''}</p>
                </div>
                <button onClick={() => { setEditing(undefined); setShowModal(true) }} className="btn-primary-style">
                    + Nouvel utilisateur
                </button>
            </div>

            <div className="mb-4">
                <input
                    className="input-base max-w-sm"
                    placeholder="Rechercher par email ou rôle…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-card border border-cream-2 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div>{[1,2,3].map(i => <div key={i} className="h-14 border-b border-cream-2 animate-pulse bg-cream/40" />)}</div>
                ) : users.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-4xl mb-4">👥</div>
                        <p className="text-slate-custom text-sm">Aucun utilisateur trouvé.</p>
                    </div>
                ) : (
                    <table className="w-full text-[13px]">
                        <thead>
                        <tr className="border-b border-cream-2 bg-cream/60">
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Email</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Rôle</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Profil</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Statut</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Créé le</th>
                            <th className="text-left px-5 py-3 font-semibold text-slate-custom uppercase text-[11px] tracking-wider">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map((u: User) => (
                            <tr key={u.id} className="border-b border-cream-2 last:border-0 hover:bg-cream/40 transition-colors">
                                <td className="px-5 py-3 font-medium text-navy">{u.email}</td>
                                <td className="px-5 py-3">
                                    <span className={ROLE_BADGE[u.role]}>{ROLE_LABELS[u.role]}</span>
                                </td>
                                <td className="px-5 py-3 text-slate-custom text-[12px]">
                                    {u.teacher_name ?? u.student_name ?? '—'}
                                </td>
                                <td className="px-5 py-3">
                                    <div className="flex gap-1.5">
                                        {u.is_active ? <span className="badge-ok">Actif</span> : <span className="badge-danger">Inactif</span>}
                                        {u.is_verified && <span className="badge-info">Vérifié</span>}
                                    </div>
                                </td>
                                <td className="px-5 py-3 text-slate-custom">{fmtDate(u.created_at)}</td>
                                <td className="px-5 py-3">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => { setEditing(u); setShowModal(true) }}
                                            className="btn-outline-style py-1 px-2.5 text-[12px]"
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm(`Supprimer ${u.email} ?`)) deleteMutation.mutate(u.id)
                                            }}
                                            className="btn-danger-style py-1 px-2.5 text-[12px]"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>

            {showModal && (
                <UserModal user={editing} onClose={() => { setShowModal(false); setEditing(undefined) }} />
            )}
        </div>
    )
}