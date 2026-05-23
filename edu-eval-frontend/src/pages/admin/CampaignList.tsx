import  { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Play, Square, X, Calendar, Megaphone } from 'lucide-react'
import {
  getCampaigns,
  createCampaign,
  activateCampaign,
  closeCampaign,
  cancelCampaign,
} from '@/services/campaignService'
import { getSemesters } from '@/services/syncService'
import { fmtDateTime } from '@/lib/utils'
import { Campaign, CampaignStatus, CampaignCreatePayload, AcademicSemester } from '@/types'

function StatusBadge({ status }: { status: CampaignStatus }) {
  const map: Record<CampaignStatus, string> = {
    DRAFT:     'bg-slate-bg text-slate-custom border border-slate-3/60',
    ACTIVE:    'bg-blue-50 text-brand-primary border border-brand-primary/20',
    CLOSED:    'bg-emerald-50 text-success border border-emerald-200',
    CANCELLED: 'bg-red-50 text-danger border border-danger/20',
  }
  const label: Record<CampaignStatus, string> = {
    DRAFT: 'Brouillon', ACTIVE: 'Active', CLOSED: 'Clôturée', CANCELLED: 'Annulée',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${map[status]}`}>
      {label[status]}
    </span>
  )
}

interface CreateModalProps { onClose: () => void }

function CreateModal({ onClose }: CreateModalProps) {
  const qc = useQueryClient()
  const [form, setForm] = useState<CampaignCreatePayload>({
    title: '',
    description: '',
    semester: '',
    start_date: '',
    end_date: '',
  })

  const { data: semesters = [] } = useQuery<AcademicSemester[]>({
    queryKey: ['semesters'],
    queryFn: () => getSemesters(),
  })

  const { mutate, isPending } = useMutation({
    mutationFn: createCampaign,
    onSuccess: () => {
      toast.success('Campagne créée avec succès')
      qc.invalidateQueries({ queryKey: ['campaigns'] })
      onClose()
    },
  })

  // FIX: pas de <form> natif — handleSubmit est appelé via onClick
  function handleSubmit() {
    if (!form.title || !form.semester || !form.start_date || !form.end_date) {
      toast.error('Remplissez tous les champs obligatoires')
      return
    }
    mutate(form)
  }

  return (
    <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-card shadow-xl border border-slate-3/60 w-full max-w-[520px] overflow-hidden animate-slide-up">
        <div className="px-6 py-4 border-b border-slate-3/60 flex items-center justify-between bg-slate-bg">
          <h2 className="font-display text-[16px] font-bold text-navy">Nouvelle campagne</h2>
          <button onClick={onClose} className="text-slate-custom hover:text-navy p-1 rounded-full hover:bg-slate-3/20 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* FIX: <div> à la place de <form> — pas de soumission native HTML */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
              Titre *
            </label>
            <input
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Ex : Évaluation Semestre 2 — 2025/2026"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
              Semestre *
            </label>
            <select
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
              value={form.semester}
              onChange={e => setForm(f => ({ ...f, semester: e.target.value }))}
            >
              <option value="">-- Choisir un semestre --</option>
              {semesters.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.is_active ? '(actif)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
                Date début *
              </label>
              <input
                type="datetime-local"
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
                value={form.start_date}
                onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
                Date fin *
              </label>
              <input
                type="datetime-local"
                className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
                value={form.end_date}
                onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-custom uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              className="w-full text-[13px] px-3 py-2 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors min-h-[80px] resize-none"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Description optionnelle…"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 text-[13px] font-medium border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors"
            >
              Annuler
            </button>
            {/* FIX: type="button" + onClick à la place de type="submit" */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className="flex-1 py-2 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors disabled:opacity-50"
            >
              {isPending ? 'Création…' : 'Créer la campagne'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function CampaignList() {
  const qc = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => getCampaigns(),
  })

  const activateMutation = useMutation({
    mutationFn: (id: string) => activateCampaign(id),
    onSuccess: () => {
      toast.success('Campagne activée avec succès')
      qc.invalidateQueries({ queryKey: ['campaigns'] })
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      toast.error(msg ?? 'Erreur lors de l\'activation')
    },
  })

  const closeMutation = useMutation({
    mutationFn: (id: string) => closeCampaign(id),
    onSuccess: () => {
      toast.success('Campagne clôturée avec succès')
      qc.invalidateQueries({ queryKey: ['campaigns'] })
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (id: string) => cancelCampaign(id),
    onSuccess: () => {
      toast.info('Campagne annulée')
      qc.invalidateQueries({ queryKey: ['campaigns'] })
    },
  })

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Campagnes d'évaluation</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            Gerez le cycle de vie des campagnes
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="py-1.5 px-4 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors shadow-sm"
        >
          + Nouvelle campagne
        </button>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-white rounded-card border border-slate-3/60 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && campaigns.length === 0 && (
        <div className="bg-white rounded-card border border-slate-3/60 p-12 text-center max-w-xl mx-auto shadow-sm flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
            <Megaphone size={22} strokeWidth={1.5} />
          </div>
          <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucune campagne enregistrée</h2>
          <p className="text-slate-custom text-[13.5px] max-w-sm mb-5">
            Planifiez et déployez votre première campagne d'évaluation pour collecter les retours des étudiants.
          </p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="py-2 px-4 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors shadow-sm"
          >
            + Créer une campagne
          </button>
        </div>
      )}

      <div className="space-y-3">
        {campaigns.map((c: Campaign) => (
          <div
            key={c.id}
            className="bg-white rounded-card border border-slate-3/60 shadow-sm p-5 flex items-center justify-between gap-4 group hover:border-slate-400 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="font-semibold text-navy text-[14.5px] truncate">{c.title}</span>
                <StatusBadge status={c.status} />
                {c.is_open && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-success border border-emerald-200 animate-pulse">
                    🟢 Ouverte
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[12px] text-slate-custom">
                <Calendar size={13} className="text-slate-2" />
                <span>{c.semester_name}</span>
                <span className="text-slate-3/60">|</span>
                <span>{fmtDateTime(c.start_date)} à {fmtDateTime(c.end_date)}</span>
              </div>
              {c.description && (
                <div className="text-[11.5px] text-slate-2 mt-1.5 max-w-2xl bg-slate-bg/50 px-2.5 py-1 rounded-sm border-l border-slate-3">
                  {c.description}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
              {c.status === 'DRAFT' && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 py-1.5 px-3 text-[12px] font-semibold bg-blue-50 text-brand-primary border border-brand-primary/20 hover:bg-brand-primary/10 rounded-input transition-colors"
                  onClick={() => activateMutation.mutate(c.id)}
                  disabled={activateMutation.isPending}
                >
                  <Play size={12} fill="currentColor" /> Activer
                </button>
              )}
              {(c.status === 'DRAFT' || c.status === 'ACTIVE') && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 py-1.5 px-3 text-[12px] font-semibold border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input transition-colors"
                  onClick={() => closeMutation.mutate(c.id)}
                  disabled={closeMutation.isPending}
                >
                  <Square size={11} fill="currentColor" /> Clôturer
                </button>
              )}
              {c.status !== 'CLOSED' && c.status !== 'CANCELLED' && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 py-1.5 px-3 text-[12px] font-semibold bg-red-50 text-danger border border-danger/20 hover:bg-danger-light rounded-input transition-colors"
                  onClick={() => {
                    if (confirm('Êtes-vous sûr de vouloir annuler cette campagne ?')) cancelMutation.mutate(c.id)
                  }}
                  disabled={cancelMutation.isPending}
                >
                  <X size={12} strokeWidth={2.5} /> Annuler
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showCreate && (
        <CreateModal onClose={() => setShowCreate(false)} />
      )}
    </div>
  )
}