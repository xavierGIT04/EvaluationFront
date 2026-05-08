import { useQuery } from '@tanstack/react-query'
import { getSyncLogs } from '@/services/syncService'
import { fmtDateTime } from '@/lib/utils'
import type { SyncLog } from '@/types'

const STATUS_BADGE: Record<SyncLog['status'], string> = {
    SUCCESS: 'badge-ok',
    FAILED:  'badge-danger',
    RUNNING: 'badge-warn',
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
        refetchInterval: 30_000,
    })

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1 className="font-display text-2xl font-bold text-navy">Journaux de synchronisation</h1>
                <p className="text-slate-custom text-[13px] mt-1">Historique des imports ERP · Actualisation toutes les 30s</p>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-20 bg-white rounded-card border border-cream-2 animate-pulse" />)}
                </div>
            ) : logs.length === 0 ? (
                <div className="bg-white rounded-card border border-cream-2 p-12 text-center">
                    <div className="text-4xl mb-4">🔄</div>
                    <h2 className="font-display text-lg font-semibold text-navy mb-2">Aucun journal</h2>
                    <p className="text-slate-custom text-sm">Les synchros ERP apparaîtront ici.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {logs.map((log: SyncLog) => (
                        <div key={log.id} className="bg-white rounded-card border border-cream-2 shadow-sm p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${
                                        log.status === 'SUCCESS' ? 'bg-green-500' :
                                            log.status === 'RUNNING' ? 'bg-yellow-500 animate-pulse' :
                                                'bg-red-500'
                                    }`} />
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-navy text-[14px]">
                        Synchronisation {TYPE_LABELS[log.sync_type]}
                      </span>
                                            <span className={STATUS_BADGE[log.status]}>
                        {log.status === 'SUCCESS' ? 'Succès' : log.status === 'RUNNING' ? 'En cours' : 'Échec'}
                      </span>
                                        </div>
                                        <div className="text-[12px] text-slate-custom">
                                            Démarré : {fmtDateTime(log.started_at)}
                                            {log.ended_at && ` · Terminé : ${fmtDateTime(log.ended_at)}`}
                                        </div>
                                    </div>
                                </div>

                                {/* Counters */}
                                <div className="flex gap-4 flex-shrink-0 text-center">
                                    {[
                                        { label: 'Enseignants', val: log.teachers_count, icon: '👩‍🏫' },
                                        { label: 'Étudiants',   val: log.students_count,  icon: '🎓' },
                                        { label: 'Cours',        val: log.courses_count,   icon: '📖' },
                                        { label: 'Inscriptions', val: log.enrollments_count, icon: '📝' },
                                    ].map(stat => (
                                        <div key={stat.label} className="bg-cream rounded-[8px] px-3 py-1.5 min-w-[60px]">
                                            <div className="text-[10px] text-slate-3 mb-0.5">{stat.icon}</div>
                                            <div className="font-display text-[18px] font-bold text-navy leading-none">{stat.val}</div>
                                            <div className="text-[10px] text-slate-custom mt-0.5">{stat.label}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {log.message && (
                                <div className="mt-3 px-3 py-2 bg-blue-50 rounded-input text-[12px] text-blue-700 border border-blue-100">
                                    ℹ️ {log.message}
                                </div>
                            )}

                            {log.errors && Object.keys(log.errors).length > 0 && (
                                <div className="mt-3 px-3 py-2 bg-red-50 rounded-input text-[12px] text-red-700 border border-red-100">
                                    ⚠️ <span className="font-semibold">Erreurs :</span>{' '}
                                    <code className="text-[11px]">{JSON.stringify(log.errors)}</code>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}