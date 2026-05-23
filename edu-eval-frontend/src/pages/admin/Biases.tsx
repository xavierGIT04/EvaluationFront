

import { useState, useEffect } from 'react'
import { AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react'
import { runBiasDetection } from '@/services/analyticsService'

// Types locaux pour l'autocomplétion
interface BiasRow {
  teacher_id: string
  teacher_name: string
  criteria_name: string
  avg_score: number
  z_score: number
  is_outlier: boolean
  direction: 'below' | 'above'
}

interface BiasResult {
  results: BiasRow[]
}

export default function Biases() {
  const [biasData, setBiasData] = useState<BiasResult | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [filterOutliersOnly, setFilterOutliersOnly] = useState<boolean>(true)

  const fetchBiases = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await runBiasDetection()
      setBiasData(data)
    } catch (err: any) {
      console.error(err)
      setError("Erreur lors de la récupération de l'analyse des biais. Vérifiez l'implémentation DRF backend.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBiases()
  }, [])

  // Filtrage des anomalies (is_outlier) selon l'état du switch
  const displayedResults = biasData?.results.filter(r =>
    filterOutliersOnly ? r.is_outlier : true
  ) ?? []

  return (
    <div className="animate-fade-in space-y-6">

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-3/40 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy mb-1">Détection des Anomalies et Biais</h1>
          <p className="text-slate-custom text-[13px]">
            Analyse statistique ($Z$-Score) identifiant les notations anormalement divergentes (écarts critiques).
          </p>
        </div>

        <div className="flex items-center gap-4 mt-4 md:mt-0 flex-wrap">
          {/* Toggle Filtre Outliers Modernisé aux couleurs de la marque */}
          <label className="inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filterOutliersOnly}
              onChange={(e) => setFilterOutliersOnly(e.target.checked)}
              className="sr-only peer"
            />
            <div className="relative w-10 h-5 bg-slate-3/40 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-danger"></div>
            <span className="ms-2.5 text-[12.5px] font-medium text-slate-custom">Anomalies critiques uniquement</span>
          </label>

          <button
            onClick={fetchBiases}
            disabled={loading}
            className="flex items-center gap-1.5 py-1.5 px-3 text-[12px] border border-slate-3/60 text-slate-custom hover:bg-slate-3/10 rounded-input shadow-sm font-semibold transition-colors disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Calcul...' : 'Actualiser'}
          </button>
        </div>
      </div>

      {/* Message d'erreur technique */}
      {error && (
        <div className="p-4 bg-danger-light border border-danger/20 text-danger text-[13px] rounded-input flex items-start gap-2 animate-fade-in">
          <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Erreur technique de traitement</p>
            <p className="opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State Harmonisé */}
      {loading && (
        <div className="bg-white rounded-card border border-slate-3/60 shadow-sm flex flex-col items-center justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-primary"></div>
          <p className="mt-4 text-[13px] text-slate-custom font-medium animate-pulse">Calcul statistique des écarts-types en cours...</p>
        </div>
      )}

      {/* Tableau des détections */}
      {!loading && biasData && (
        <div className="bg-white shadow-sm border border-slate-3/60 rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
              <tr className="bg-slate-bg/50 border-b border-slate-3/60 text-[11px] font-semibold text-slate-custom uppercase tracking-wider">
                <th className="px-6 py-3.5">Enseignant</th>
                <th className="px-6 py-3.5">Critère Audité</th>
                <th className="px-6 py-3.5 text-center">Note Moyenne</th>
                <th className="px-6 py-3.5 text-center">Indice de déviation ($Z$-Score)</th>
                <th className="px-6 py-3.5 text-right">Gravité / Statut</th>
              </tr>
              </thead>
              <tbody className="divide-y divide-slate-3/20 text-slate-custom">
              {displayedResults.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-2 italic">
                    Aucune anomalie statistique détectée avec les critères actuels.
                  </td>
                </tr>
              ) : (
                displayedResults.map((row, index) => (
                  <tr key={index} className="hover:bg-slate-bg/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-navy">{row.teacher_name}</div>
                      <div className="text-[11px] text-slate-2">ID: {row.teacher_id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-custom">{row.criteria_name}</span>
                    </td>
                    <td className="px-6 py-4 text-center font-mono font-bold text-navy">
                      {row.avg_score.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                        <span className={`font-mono px-2 py-0.5 rounded text-[11px] font-semibold ${
                          row.is_outlier
                            ? 'bg-red-50 text-danger font-bold border border-red-100'
                            : 'bg-slate-bg text-slate-custom'
                        }`}>
                          {row.z_score > 0 ? `+${row.z_score.toFixed(2)}` : row.z_score.toFixed(2)}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {row.is_outlier ? (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium ${
                          row.direction === 'below'
                            ? 'bg-red-50 text-danger border border-red-100'
                            : 'bg-amber-50 text-warning border border-amber-100'
                        }`}>
                            <AlertTriangle size={11} />
                          {row.direction === 'below' ? 'Sous-notation Critique' : 'Sur-notation Critique'}
                          </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-emerald-50 text-success border border-emerald-100">
                            <CheckCircle2 size={11} />
                            Neutre / Normal
                          </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )

}