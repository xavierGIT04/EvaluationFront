import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { getCriteria, createCriterion, updateCriterion } from '@/services/evalService'
import type { EvaluationCriteria, CriteriaCategory } from '@/types'

const CATEGORY_LABELS: Record<CriteriaCategory, string> = {
    PEDAGOGY:     'Pédagogie',
    CONTENT:      'Contenu du cours',
    BEHAVIOR:     'Comportement',
    AVAILABILITY: 'Disponibilité',
    ORGANIZATION: 'Organisation',
}

const CATEGORY_COLORS: Record<CriteriaCategory, string> = {
    PEDAGOGY:     'badge-info',
    CONTENT:      'badge-navy',
    BEHAVIOR:     'badge-warn',
    AVAILABILITY: 'badge-ok',
    ORGANIZATION: 'badge-gold',
}

type CriterionForm = {
    name: string
    description: string
    category: CriteriaCategory
    weight: string
    is_active: boolean
}

const EMPTY_FORM: CriterionForm = {
    name: '',
    description: '',
    category: 'PEDAGOGY',
    weight: '20',
    is_active: true,
}

interface CriterionModalProps {
    criterion?: EvaluationCriteria
    onClose: () => void
}

function CriterionModal({ criterion, onClose }: CriterionModalProps) {
    const qc = useQueryClient()
    const isEdit = !!criterion
    const [form, setForm] = useState<CriterionForm>(
        criterion
            ? {
                name: criterion.name,
                description: criterion.description ?? '',
                category: criterion.category as CriteriaCategory,
                weight: criterion.weight,
                is_active: criterion.is_active,
            }
            : EMPTY_FORM
    )

    const { mutate, isPending } = useMutation({
        mutationFn: (payload: CriterionForm) =>
            isEdit
                ? updateCriterion(criterion!.id, { ...payload, weight: payload.weight as unknown as string })
                : createCriterion({ ...payload }),
        onSuccess: () => {
            toast.success(isEdit ? 'Critère mis à jour' : 'Critère créé')
            qc.invalidateQueries({ queryKey: ['evaluationCriteria'] })
            onClose()
        },
    })

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!form.name || !form.weight) {
            toast.error('Remplissez tous les champs obligatoires')
            return
        }
        mutate(form)
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[20px] shadow-card w-full max-w-[500px]">
                <div className="px-8 py-6 border-b border-cream-2 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-navy">
                        {isEdit ? 'Modifier le critère' : 'Nouveau critère'}
                    </h2>
                    <button onClick={onClose} className="text-slate-3 hover:text-navy">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="p-8 space-y-4">
                    <div>
                        <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                            Nom *
                        </label>
                        <input
                            className="input-base"
                            value={form.name}
                            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            placeholder="Ex : Clarté des explications"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                                Catégorie *
                            </label>
                            <select
                                className="input-base"
                                value={form.category}
                                onChange={e => setForm(f => ({ ...f, category: e.target.value as CriteriaCategory }))}
                            >
                                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                                Poids (%) *
                            </label>
                            <input
                                className="input-base"
                                type="number"
                                min="1"
                                max="100"
                                step="0.01"
                                value={form.weight}
                                onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                            Description
                        </label>
                        <textarea
                            className="input-base min-h-[80px]"
                            value={form.description}
                            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                            placeholder="Description optionnelle…"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="is_active"
                            checked={form.is_active}
                            onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                            className="w-4 h-4"
                        />
                        <label htmlFor="is_active" className="text-[13px] text-slate-custom">Critère actif</label>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="flex-1 btn-outline-style justify-center py-2.5">
                            Annuler
                        </button>
                        <button type="submit" disabled={isPending} className="flex-1 btn-primary-style justify-center py-2.5">
                            {isPending ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function EvalCriteriaAdmin() {
    const [showModal, setShowModal] = useState(false)
    const [editing, setEditing] = useState<EvaluationCriteria | undefined>()

    const { data: criteria = [], isLoading } = useQuery({
        queryKey: ['evaluationCriteria'],
        queryFn: getCriteria,
    })

    const totalWeight = criteria
        .filter(c => c.is_active)
        .reduce((acc, c) => acc + parseFloat(c.weight), 0)

    function openEdit(c: EvaluationCriteria) {
        setEditing(c)
        setShowModal(true)
    }

    function openCreate() {
        setEditing(undefined)
        setShowModal(true)
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="font-display text-2xl font-bold text-navy">Critères d'évaluation</h1>
                    <p className="text-slate-custom text-[13px] mt-1">
                        Poids total actif : <span className={totalWeight === 100 ? 'text-green-700 font-semibold' : 'text-red-600 font-semibold'}>{totalWeight.toFixed(0)}%</span>
                        {totalWeight !== 100 && ' — Le total devrait être 100%'}
                    </p>
                </div>
                <button onClick={openCreate} className="btn-primary-style">
                    + Nouveau critère
                </button>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-16 bg-white rounded-card border border-cream-2 animate-pulse" />)}
                </div>
            ) : criteria.length === 0 ? (
                <div className="bg-white rounded-card border border-cream-2 p-12 text-center">
                    <div className="text-4xl mb-4">📋</div>
                    <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun critère défini</h2>
                    <p className="text-slate-custom text-sm mb-4">Créez des critères ou lancez la commande <code className="bg-cream px-1 rounded text-[12px]">seed_evaluation_criteria</code>.</p>
                    <button onClick={openCreate} className="btn-primary-style">+ Créer un critère</button>
                </div>
            ) : (
                <div className="space-y-3">
                    {criteria.map(c => (
                        <div
                            key={c.id}
                            className={`bg-white rounded-card border shadow-sm p-5 flex items-center gap-4 ${
                                c.is_active ? 'border-cream-2' : 'border-cream-2 opacity-60'
                            }`}
                        >
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-semibold text-navy text-[14px]">{c.name}</span>
                                    <span className={CATEGORY_COLORS[c.category as CriteriaCategory] ?? 'badge-navy'}>
                    {CATEGORY_LABELS[c.category as CriteriaCategory] ?? c.category}
                  </span>
                                    {!c.is_active && <span className="badge-danger text-[10px]">Inactif</span>}
                                </div>
                                {c.description && (
                                    <div className="text-[12px] text-slate-custom">{c.description}</div>
                                )}
                            </div>
                            <div className="flex items-center gap-4 flex-shrink-0">
                                <div className="text-right">
                                    <div className="font-display text-[22px] font-bold text-navy leading-none">{parseFloat(c.weight).toFixed(0)}%</div>
                                    <div className="text-[11px] text-slate-3">v{c.version}</div>
                                </div>
                                <button
                                    onClick={() => openEdit(c)}
                                    className="btn-outline-style py-1.5 px-3 text-[12px]"
                                >
                                    ✏️ Modifier
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <CriterionModal
                    criterion={editing}
                    onClose={() => { setShowModal(false); setEditing(undefined) }}
                />
            )}
        </div>
    )
}