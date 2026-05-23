import { useState, useEffect } from 'react'
import { RefreshCw, Users, Layers, AlertCircle } from 'lucide-react'
import { runClustering, ClusteringResult } from '@/services/analyticsService'

export default function Clusters() {
  const [kValue, setKValue] = useState<number>(3)
  const [clusteringData, setClusteringData] = useState<ClusteringResult | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedSemester, setSelectedSemester] = useState<string>('')

  const fetchClusters = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await runClustering(kValue, selectedSemester || undefined)
      setClusteringData(data)
    } catch (err: any) {
      console.error(err)
      setError("Impossible de générer les clusters. Vérifiez la connexion avec le backend Django.")
    } finally {
      setLoading(false)
    }
  }

  // Lancement automatique au premier chargement
  useEffect(() => {
    fetchClusters()
  }, [])

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header & Action Bar ────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-3/40 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy mb-1">Segmentation IA (Clustering)</h1>
          <p className="text-slate-custom text-[13px]">
            Regroupement automatique des enseignants via l'algorithme $K$-Means basé sur leurs évaluations.
          </p>
        </div>

        {/* Barre d'actions / Filtres */}
        <div className="flex flex-wrap items-center gap-4 mt-4 md:mt-0">
          <div className="flex items-center gap-2">
            <label htmlFor="k-select" className="text-[13px] font-medium text-slate-custom">
              Nombre de groupes ($K$) :
            </label>
            <select
              id="k-select"
              value={kValue}
              onChange={(e) => setKValue(Number(e.target.value))}
              className="text-[13px] px-3 py-1.5 bg-white border border-slate-3/60 rounded-input focus:border-brand-primary outline-none transition-colors"
            >
              {[2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>{num}</option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchClusters}
            disabled={loading}
            className="inline-flex items-center gap-1.5 py-1.5 px-4 text-[13px] font-medium bg-brand-primary hover:bg-brand-hover text-white rounded-input transition-colors shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Analyse...' : "Relancer l'analyse"}
          </button>
        </div>
      </div>

      {/* Gestion de l'état Error */}
      {error && (
        <div className="p-4 bg-danger-light border border-danger/20 text-danger text-[13px] rounded-input flex items-start gap-2 animate-fade-in">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Erreur de segmentation</p>
            <p className="opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State Harmonisé */}
      {loading && (
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm flex flex-col items-center justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-primary"></div>
          <p className="mt-4 text-[13px] text-slate-custom font-medium animate-pulse">
            Calcul des centroïdes et répartition matricielle des enseignants...
          </p>
        </div>
      )}

      {/* Affichage des Résultats de Segmentation */}
      {!loading && clusteringData && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {clusteringData.clusters.map((cluster) => (
            <div
              key={cluster.cluster_id}
              className="bg-white rounded-card border border-slate-3/60 shadow-sm overflow-hidden flex flex-col group hover:border-slate-400 transition-colors"
            >
              {/* Header du Cluster */}
              <div className="p-5 border-b border-slate-3/60 bg-slate-bg/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-brand-primary border border-brand-primary/20">
                    <Layers size={11} />
                    Groupe {cluster.cluster_id + 1}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-2 font-medium">
                    <Users size={12} />
                    {cluster.size} {cluster.size > 1 ? 'enseignants' : 'enseignant'}
                  </span>
                </div>
                <h3 className="text-[16px] font-bold text-navy capitalize">
                  {cluster.label || `Profil type ${cluster.cluster_id + 1}`}
                </h3>
                <div className="mt-3 pt-2.5 border-t border-slate-3/40 text-[12px] text-slate-custom flex justify-between items-center">
                  <span className="text-slate-2">Score moyen du groupe :</span>
                  <span className="font-mono font-bold text-navy bg-white px-2 py-0.5 rounded border border-slate-3/40">
                    {cluster.centroid[0].toFixed(1)} / 100
                  </span>
                </div>
              </div>

              {/* Liste des enseignants encapsulés */}
              <div className="p-3 flex-1 overflow-y-auto max-h-80 divide-y divide-slate-3/20">
                {cluster.teachers.length === 0 ? (
                  <p className="text-[12px] text-slate-2 italic text-center py-6">
                    Aucun enseignant associé à ce groupe.
                  </p>
                ) : (
                  cluster.teachers.map((teacher) => (
                    <div
                      key={teacher.teacher_id}
                      className="py-2.5 flex items-center justify-between hover:bg-slate-bg px-2 rounded-sm transition-colors"
                    >
                      <div className="truncate pr-2">
                        <p className="text-[13px] font-semibold text-navy truncate">{teacher.teacher_name}</p>
                        <p className="text-[11px] text-slate-2">ID: {teacher.teacher_id}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
                          teacher.score >= 75
                            ? 'bg-emerald-50 text-success border-emerald-100' :
                            teacher.score >= 55
                              ? 'bg-amber-50 text-warning border-amber-100'
                              : 'bg-red-50 text-danger border-red-100'
                        }`}>
                          {teacher.score.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}