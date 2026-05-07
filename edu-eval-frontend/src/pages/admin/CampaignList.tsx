import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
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

// ── Badge de statut ───────────────────────────────────────────
function StatusBadge({ status }: { status: CampaignStatus }) {
  const map: Record<CampaignStatus, string> = {
    DRAFT:     'badge-navy',
    ACTIVE:    'badge-ok',
    CLOSED:    'badge-info',
    CANCELLED: 'badge-danger',
  }
  const label: Record<CampaignStatus, string> = {
    DRAFT: 'Brouillon', ACTIVE: 'Active', CLOSED: 'Clôturée', CANCELLED: 'Annulée',
  }
  return <span className={map[status]}>{label[status]}</span>
}

// ── Modal de création ─────────────────────────────────────────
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title || !form.semester || !form.start_date || !form.end_date) {
      toast.error('Remplissez tous les champs obligatoires')
      return
    }
    mutate(form)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-[20px] shadow-card w-full max-w-[520px]">
        <div className="px-8 py-6 border-b border-cream-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-navy">Nouvelle campagne</h2>
          <button onClick={onClose} className="text-slate-3 hover:text-navy">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
              Titre *
            </label>
            <input
              className="input-base"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Ex : Évaluation Semestre 2 — 2025/2026"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
              Semestre *
            </label>
            <select
              className="input-base"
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
              <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                Date début *
              </label>
              <input
                type="datetime-local"
                className="input-base"
                value={form.start_date}
                onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-custom uppercase tracking-wider mb-1.5">
                Date fin *
              </label>
              <input
                type="datetime-local"
                className="input-base"
                value={form.end_date}
                onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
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

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 btn-outline-style justify-center py-2.5">
              Annuler
            </button>
            <button type="submit" disabled={isPending} className="flex-1 btn-primary-style justify-center py-2.5">
              {isPending ? 'Création…' : 'Créer la campagne'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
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
      toast.success('Campagne activée')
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
      toast.success('Campagne clôturée')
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
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Campagnes d'évaluation</h1>
          <p className="text-slate-custom text-[13px] mt-1">
            Gérez le cycle de vie des campagnes (DRAFT → ACTIVE → CLOSED)
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary-style">
          + Nouvelle campagne
        </button>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-white rounded-card border border-cream-2 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && campaigns.length === 0 && (
        <div className="bg-white rounded-card border border-cream-2 p-12 text-center">
          <div className="text-4xl mb-4">📢</div>
          <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucune campagne</h2>
          <p className="text-slate-custom text-sm mb-4">
            Créez votre première campagne d'évaluation.
          </p>
          <button onClick={() => setShowCreate(true)} className="btn-primary-style">
            + Créer une campagne
          </button>
        </div>
      )}

      <div className="space-y-3">
        {campaigns.map((c: Campaign) => (
          <div
            key={c.id}
            className="bg-white rounded-card border border-cream-2 shadow-sm p-5 flex items-center gap-4"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-navy text-[14px] truncate">{c.title}</span>
                <StatusBadge status={c.status} />
                {c.is_open && (
                  <span className="badge-ok text-[10px] animate-pulse">🟢 Ouverte</span>
                )}
              </div>
              <div className="text-[12px] text-slate-custom">
                {c.semester_name} · {fmtDateTime(c.start_date)} → {fmtDateTime(c.end_date)}
              </div>
              {c.description && (
                <div className="text-[11px] text-slate-3 mt-0.5">{c.description}</div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {c.status === 'DRAFT' && (
                <button
                  className="btn-gold-style py-1.5 px-3 text-[12px]"
                  onClick={() => activateMutation.mutate(c.id)}
                  disabled={activateMutation.isPending}
                >
                  ▶ Activer
                </button>
              )}
              {(c.status === 'DRAFT' || c.status === 'ACTIVE') && (
                <button
                  className="btn-outline-style py-1.5 px-3 text-[12px]"
                  onClick={() => closeMutation.mutate(c.id)}
                  disabled={closeMutation.isPending}
                >
                  ⬛ Clôturer
                </button>
              )}
              {c.status !== 'CLOSED' && c.status !== 'CANCELLED' && (
                <button
                  className="btn-danger-style py-1.5 px-3 text-[12px]"
                  onClick={() => {
                    if (confirm('Annuler cette campagne ?')) cancelMutation.mutate(c.id)
                  }}
                  disabled={cancelMutation.isPending}
                >
                  ✕ Annuler
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showCreate && <CreateModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}