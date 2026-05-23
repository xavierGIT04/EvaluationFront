import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { X, Sliders, AlertCircle, CheckCircle2 } from 'lucide-react'
import { getCriteria, createCriterion, updateCriterion } from '@/services/evalService'
import type { EvaluationCriteria, CriteriaCategory } from '@/types'

const CATEGORY_LABELS: Record<CriteriaCategory, string> = {
  PEDAGOGY:     'Pédagogie',
  CONTENT:      'Contenu du cours',
  BEHAVIOR:     'Comportement',
  AVAILABILITY: 'Disponibilité',
  ORGANIZATION: 'Organisation',
}

// Couleurs de badges adaptées à la charte "Tech Blue & Clean"
const CATEGORY_COLORS: Record<CriteriaCategory, string> = {
  PEDAGOGY:     'bg-blue-50 text-brand-primary border-brand-primary/10',
  CONTENT:      'bg-slate-bg text-navy border-slate-3/60',
  BEHAVIOR:     'bg-amber-50 text-warning border-amber-200',
  AVAILABILITY: 'bg-emerald-50 text-success border-emerald-200',
  ORGANIZATION: 'bg-indigo-50 text-indigo-700 border-indigo-100',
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
      toast.success(isEdit ? 'Critère mis à jour avec succès' : 'Critère créé avec succès')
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
    <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-card shadow-xl border border-slate-3/60 w-full max-w-[500px] overflow-hidden animate-slide-up">
        <div className="px-6 py-4 border-b border-slate-3/60 flex items-center justify-between bg-slate-bg">
          <h2 className="font-display text-[16px] font-bold text-navy">
            {isEdit ? 'Modifier le critère' : 'Nouveau critère d\'évaluation'}
          </h2>
          <button onClick={onClose} className="text-slate-custom hover:text-navy p-1 rounded-full hover:bg-slate-3/20 transition-colors">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
              Nom du critère *
            </label>
            <input
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Ex : Clarté des explications et pédagogie"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
                Catégorie *
              </label>
              <select
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as CriteriaCategory }))}
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
                Poids pondéré (%) *
              </label>
              <input
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors font-mono font-bold"
                type="number"
                min="1"
                max="100"
                step="0.1"
                value={form.weight}
                onChange={e => setForm(f => ({ ...f, weight: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
              Description ou consignes d'évaluation
            </label>
            <textarea
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors min-h-[80px] resize-none"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Détaillez ici ce que l'étudiant doit évaluer spécifiquement à travers ce critère…"
            />
          </div>

          <div className="flex items-center gap-2 select-none py-1">
            <input
              type="checkbox"
              id="is_active"
              checked={form.is_active}
              onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
              className="w-4 h-4 rounded text-brand-primary border-slate-3/60 focus:ring-brand-primary"
            />
            <label htmlFor="is_active" className="text-[13px] font-medium text-slate-custom cursor-pointer">
              Rendre ce critère actif pour les prochaines vagues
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
              {isPending ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Créer le critère'}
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

  // Calcul du poids total cumulé actif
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
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Critères d'évaluation</h1>
          <div className="flex items-center gap-2 text-[13px] mt-1.5 flex-wrap">
            <span className="text-slate-custom">Poids total actif :</span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-bold border ${
              Math.abs(totalWeight - 100) < 0.01
                ? 'bg-emerald-50 text-success border-emerald-200'
                : 'bg-red-50 text-danger border-red-100 animate-pulse'
            }`}>
              {Math.abs(totalWeight - 100) < 0.01 ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
              {totalWeight.toFixed(1)}%
            </span>
            {Math.abs(totalWeight - 100) > 0.01 && (
              <span className="text-danger font-medium text-[12.5px]">
                — Ajustez les coefficients pour atteindre strictement 100%
              </span>
            )}
          </div>
        </div>
        <button
          onClick={openCreate}
          className="py-1.5 px-4 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors shadow-sm"
        >
          + Nouveau critère
        </button>
      </div>

      {/* ── Skeletons ou Empty State ─────────────────────────────────────── */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-white rounded-card border border-slate-3/60 animate-pulse" />
          ))}
        </div>
      ) : criteria.length === 0 ? (
        <div className="bg-white rounded-card border border-slate-3/60 p-12 text-center max-w-xl mx-auto shadow-sm flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
            <Sliders size={22} strokeWidth={1.5} />
          </div>
          <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun critère configuré</h2>
          <p className="text-slate-custom text-[13.5px] max-w-sm mb-4">
            Initialisez vos indicateurs de performance ou utilisez les scripts de synchronisation pour configurer la grille.
          </p>
          <button
            onClick={openCreate}
            className="py-2 px-4 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors shadow-sm"
          >
            + Créer un critère
          </button>
        </div>
      ) : (
        /* ── Liste des critères ─────────────────────────────────────────── */
        <div className="space-y-3">
          {criteria.map(c => (
            <div
              key={c.id}
              className={`bg-white rounded-card border shadow-sm p-5 flex items-center justify-between gap-4 transition-all ${
                c.is_active
                  ? 'border-slate-3/60 hover:border-slate-400'
                  : 'border-slate-3/40 bg-slate-bg/30 opacity-60'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                  <span className="font-semibold text-navy text-[14.5px]">{c.name}</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                    CATEGORY_COLORS[c.category as CriteriaCategory] ?? 'bg-slate-bg text-slate-custom border-slate-3/60'
                  }`}>
                    {CATEGORY_LABELS[c.category as CriteriaCategory] ?? c.category}
                  </span>
                  {!c.is_active && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-danger border border-red-100">
                      Masqué / Inactif
                    </span>
                  )}
                </div>
                {c.description && (
                  <div className="text-[12.5px] text-slate-custom max-w-3xl">{c.description}</div>
                )}
              </div>

              <div className="flex items-center gap-5 flex-shrink-0">
                <div className="text-right">
                  <div className="font-display text-[22px] font-bold text-navy font-mono leading-none">
                    {parseFloat(c.weight).toFixed(0)}%
                  </div>
                </div>
                <button
                  onClick={() => openEdit(c)}
                  className="inline-flex items-center py-1.5 px-3 text-[12px] font-semibold border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors shadow-sm"
                >
                  Modifier
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal d'édition/création */}
      {showModal && (
        <CriterionModal
          criterion={editing}
          onClose={() => { setShowModal(false); setEditing(undefined) }}
        />
      )}
    </div>
  )
}