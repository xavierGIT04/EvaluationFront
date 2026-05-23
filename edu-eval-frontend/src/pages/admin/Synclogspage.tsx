import { useQuery } from '@tanstack/react-query'
import { RefreshCw, AlertCircle, CheckCircle2, History } from 'lucide-react'
import { getSyncLogs } from '@/services/syncService'
import { fmtDateTime } from '@/lib/utils'
import type { SyncLog } from '@/types'

// Mappage des statuts sur la charte sémantique unifiée
const STATUS_BADGE_CLASSES: Record<SyncLog['status'], string> = {
  SUCCESS: 'bg-emerald-50 text-success border-emerald-100',
  FAILED:  'bg-red-50 text-danger border-red-100',
  RUNNING: 'bg-amber-50 text-warning border-amber-100 animate-pulse',
}

const STATUS_LABELS: Record<SyncLog['status'], string> = {
  SUCCESS: 'Succès',
  FAILED:  'Échec',
  RUNNING: 'En cours',
}

const TYPE_LABELS: Record<SyncLog['sync_type'], string> = {
  FULL:    'Complète',
  PARTIAL: 'Partielle',
  MANUAL:  'Manuelle',
}

export default function SyncLogsPage() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['syncLogs'],
    queryFn: getSyncLogs,
    refetchInterval: 30_000, // Actualisation automatique toutes les 30 secondes
  })

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-3/40 pb-4 gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Journaux de synchronisation</h1>
          <p className="text-slate-custom text-[13px]">
            Historique d'exécution des pipelines et tâches de fond ERP · Actualisation toutes les 30s
          </p>
        </div>
        {/* Indicateur visuel d'arrière-plan */}
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-primary bg-blue-50/60 border border-brand-primary/10 px-2.5 py-1 rounded-full w-fit">
          <RefreshCw size={12} className="animate-spin" />
          <span>Flux actif</span>
        </div>
      </div>

      {/* ── Liste des journaux ou Skeletons ───────────────────────────────── */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-white rounded-card border border-slate-3/60 animate-pulse" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-card border border-slate-3/60 p-12 text-center max-w-xl mx-auto shadow-sm flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-brand-primary flex items-center justify-center mb-4">
            <History size={22} strokeWidth={1.5} />
          </div>
          <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun historique disponible</h2>
          <p className="text-slate-custom text-[13.5px]">
            Aucune tâche de synchronisation n'a encore été enregistrée ou planifiée sur l'infrastructure Django.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log: SyncLog) => (
            <div
              key={log.id}
              className={`bg-white rounded-card border shadow-sm p-5 transition-colors ${
                log.status === 'RUNNING' ? 'border-brand-primary ring-1 ring-brand-primary/20' : 'border-slate-3/60 hover:border-slate-400'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  {/* Pastille lumineuse d'état */}
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
                    log.status === 'SUCCESS' ? 'bg-success' :
                      log.status === 'RUNNING' ? 'bg-warning animate-ping' :
                        'bg-danger'
                  }`} />

                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-navy text-[14.5px]">
                        Pipeline {TYPE_LABELS[log.sync_type]}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold border ${STATUS_BADGE_CLASSES[log.status]}`}>
                        {STATUS_LABELS[log.status]}
                      </span>
                    </div>
                    <div className="text-[12px] text-slate-2 font-medium">
                      Lancé le : {fmtDateTime(log.started_at)}
                      {log.ended_at && ` · Finalisé le : ${fmtDateTime(log.ended_at)}`}
                    </div>
                  </div>
                </div>

                {/* Blocs Métriques Compteurs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-shrink-0 lg:text-right">
                  {[
                    { label: 'Enseignants', val: log.teachers_count },
                    { label: 'Étudiants',   val: log.students_count },
                    { label: 'Cours',        val: log.courses_count },
                    { label: 'Inscriptions', val: log.enrollments_count },
                  ].map(stat => (
                    <div key={stat.label} className="bg-slate-bg/50 border border-slate-3/40 rounded-input px-3 py-1.5 min-w-[75px] text-center">
                      <div className="font-display text-[16px] font-bold text-navy font-mono leading-none">
                        {stat.val}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-custom mt-1 tracking-tight">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Messages d'information du pipeline */}
              {log.message && (
                <div className="mt-3.5 px-3 py-2 bg-slate-bg/70 rounded-input text-[12px] text-slate-custom border border-slate-3/60 flex items-start gap-1.5">
                  <CheckCircle2 size={14} className="text-brand-primary flex-shrink-0 mt-0.5" />
                  <span>{log.message}</span>
                </div>
              )}

              {/* Traitement et isolation des exceptions de synchronisation */}
              {log.errors && Object.keys(log.errors).length > 0 && (
                <div className="mt-3.5 px-3 py-2 bg-red-50/60 rounded-input text-[12px] text-danger border border-red-100 flex items-start gap-1.5">
                  <AlertCircle size={14} className="text-danger flex-shrink-0 mt-0.5" />
                  <div className="w-full overflow-hidden">
                    <span className="font-semibold">Payload d'erreurs intercepté :</span>{' '}
                    <code className="text-[11px] block mt-1 bg-white p-1.5 rounded border border-red-200/60 font-mono text-slate-custom overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(log.errors, null, 2)}
                    </code>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}