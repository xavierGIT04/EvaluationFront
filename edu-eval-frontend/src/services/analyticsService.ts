/**
 * analyticsService.ts — CORRIGÉ
 *
 * Problèmes résolus :
 * 1. getDashboardStats() : le backend /api/analytics/kpis/ retourne un objet
 *    { kpis, score_trends, criteria_breakdown, attendance_summary }
 *    Le frontend attendait un objet plat DashboardStats → adaptateur ajouté.
 *
 * 2. getRanking() : le backend retourne avg_score et eval_count,
 *    le frontend attendait global_score et submissions_count → mappé.
 *
 * 3. getHeatmap() : le backend retourne department_name/department_code/avg_score,
 *    le frontend attendait department/criterion/score → mappé.
 *
 * 4. getTrends() : le backend retourne semester_name/avg_score/eval_count,
 *    le frontend attendait period/score/count → mappé.
 *
 * 5. Ajout de getKPIs(), getCriteriaBreakdown(), getAttendanceSummary()
 *    pour les nouvelles pages Analytics et Director.
 */

import apiClient from '@/lib/apiClient'
import type {
  DashboardStats,
  HeatmapCell,
  RankingEntry,
  ScoreEvolution,
} from '@/types'

// ── Types internes (format backend) ──────────────────────────────────────────

interface BackendKPIs {
  total_submissions: number
  avg_global_score: number | null
  teachers_evaluated: number
  total_teachers: number
  participation_rate: number
}

interface BackendDashboardResponse {
  kpis: BackendKPIs
  score_trends: BackendTrend[]
  criteria_breakdown: BackendCriteriaBreakdown[]
  attendance_summary: BackendAttendanceSummary
}

interface BackendRankingEntry {
  rank: number
  teacher_id: string
  teacher_name: string
  department: string
  avg_score: number
  eval_count: number
}

interface BackendHeatmapEntry {
  department_id: string
  department_name: string
  department_code: string
  avg_score: number
  eval_count: number
}

interface BackendTrend {
  semester_id: string
  semester_name: string
  academic_year: string
  avg_score: number
  eval_count: number
}

export interface BackendCriteriaBreakdown {
  criteria_id: string
  criteria_name: string
  criteria_category: string
  weight: number
  avg_score: number
  response_count: number
}

export interface BackendAttendanceSummary {
  total: number
  on_time: number
  late: number
  absent: number
  punctuality_rate: number
}

// ── Adaptateurs format backend → format frontend ──────────────────────────────

function adaptDashboardStats(raw: BackendDashboardResponse): DashboardStats {
  const k = raw.kpis
  return {
    totalEvaluated: k.teachers_evaluated,
    responseRate: k.participation_rate,
    globalScore: k.avg_global_score ?? 0,
    activeAlerts: 0, // calculé côté client depuis les biais si besoin
    deltaPrev: {
      totalEvaluated: 0,
      responseRate: 0,
      globalScore: 0,
      activeAlerts: 0,
    },
  }
}

function adaptRanking(raw: BackendRankingEntry[]): RankingEntry[] {
  return raw.map(r => ({
    teacher_id: r.teacher_id,
    teacher_name: r.teacher_name,
    department: r.department,
    global_score: r.avg_score,
    submissions_count: r.eval_count,
  }))
}

function adaptHeatmap(raw: BackendHeatmapEntry[]): HeatmapCell[] {
  // Le backend renvoie un score par département (pas de croisement critère).
  // On crée une entrée "Global" pour chaque département.
  return raw.map(d => ({
    department: d.department_name,
    criterion: 'Global',
    score: d.avg_score,
  }))
}

function adaptTrends(raw: BackendTrend[]): ScoreEvolution[] {
  return raw.map(t => ({
    period: t.semester_name,
    score: t.avg_score,
    count: t.eval_count,
  }))
}

// ── Fonctions exportées ───────────────────────────────────────────────────────

/**
 * KPIs globaux du tableau de bord admin.
 * Appelle GET /api/analytics/kpis/
 * Adapte la réponse imbriquée vers DashboardStats plat.
 */
export async function getDashboardStats(semesterId?: string): Promise<DashboardStats> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<BackendDashboardResponse>(
    '/analytics/kpis/',
    { params }
  )
  return adaptDashboardStats(data)
}

/**
 * Données brutes KPIs backend (pour Analytics avancée).
 */
export async function getKPIs(semesterId?: string): Promise<BackendKPIs> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<BackendDashboardResponse>(
    '/analytics/kpis/',
    { params }
  )
  return data.kpis
}

/**
 * Score moyen par critère (pour radar chart Director).
 */
export async function getCriteriaBreakdown(
  semesterId?: string
): Promise<BackendCriteriaBreakdown[]> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<BackendDashboardResponse>(
    '/analytics/kpis/',
    { params }
  )
  return data.criteria_breakdown
}

/**
 * Résumé de ponctualité (pour Director Dashboard).
 */
export async function getAttendanceSummary(
  semesterId?: string
): Promise<BackendAttendanceSummary> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<BackendDashboardResponse>(
    '/analytics/kpis/',
    { params }
  )
  return data.attendance_summary
}

/**
 * Classement des enseignants.
 * Adapte avg_score → global_score et eval_count → submissions_count.
 */
export async function getRanking(
  params?: { semester_id?: string; top_n?: number; semester?: string; page?: number }
): Promise<RankingEntry[]> {
  const queryParams = {
    semester_id: params?.semester_id ?? params?.semester,
    top_n: params?.top_n ?? 20,
  }
  const { data } = await apiClient.get<BackendRankingEntry[]>(
    '/analytics/ranking/',
    { params: queryParams }
  )
  return adaptRanking(data)
}

/**
 * Heatmap par département.
 * Adapte department_name/avg_score → { department, criterion, score }.
 */
export async function getHeatmap(params?: { semester_id?: string; semester?: string }): Promise<HeatmapCell[]> {
  const queryParams = { semester_id: params?.semester_id ?? params?.semester }
  const { data } = await apiClient.get<BackendHeatmapEntry[]>(
    '/analytics/heatmap/',
    { params: queryParams }
  )
  return adaptHeatmap(data)
}

/**
 * Évolution des scores par semestre.
 * Adapte semester_name/avg_score/eval_count → { period, score, count }.
 */
export async function getTrends(): Promise<ScoreEvolution[]> {
  const { data } = await apiClient.get<BackendTrend[]>('/analytics/trends/')
  return adaptTrends(data)
}

// ── Services IA (nouveaux) ────────────────────────────────────────────────────

export interface ClusteringResult {
  id: string
  k: number
  clusters: Array<{
    cluster_id: number
    centroid: number[]
    label: string
    teachers: Array<{ teacher_id: string; teacher_name: string; score: number }>
    size: number
  }>
}

export interface BiasResult {
  id: string
  results: Array<{
    teacher_id: string
    teacher_name: string
    criteria_id: string
    criteria_name: string
    avg_score: number
    z_score: number
    is_outlier: boolean
    direction: 'above' | 'below'
  }>
}

export interface RecommendationResult {
  teacher_id: string
  global_avg: number | null
  recommendations: Array<{
    criteria_id: string
    criteria_name: string
    category: string
    avg_score: number
    score_pct: number
    recommendation: string
  }>
  needs_improvement: boolean
}

/**
 * Lance un clustering K-Means côté backend.
 */
export async function runClustering(
  k = 3,
  semesterId?: string
): Promise<ClusteringResult> {
  const { data } = await apiClient.post<ClusteringResult>('/ai/clustering/', {
    k,
    semester_id: semesterId,
  })
  return data
}

/**
 * Lance la détection de biais par z-score.
 */
export async function runBiasDetection(semesterId?: string): Promise<BiasResult> {
  const { data } = await apiClient.post<BiasResult>('/ai/bias/', {
    semester_id: semesterId,
  })
  return data
}

/**
 * Recommandations pour un enseignant.
 */
export async function getRecommendations(
  teacherId: string,
  semesterId?: string
): Promise<RecommendationResult> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<RecommendationResult>(
    `/ai/recommendations/${teacherId}/`,
    { params }
  )
  return data
}

// ── Rapports (exports) ────────────────────────────────────────────────────────

/**
 * Télécharge le classement en CSV.
 * Retourne un Blob pour déclencher le download côté client.
 */
export async function downloadRankingCSV(semesterId?: string): Promise<Blob> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<Blob>('/reports/ranking/csv/', {
    params,
    responseType: 'blob',
  })
  return data
}

/**
 * Télécharge le classement en Excel.
 */
export async function downloadRankingExcel(semesterId?: string): Promise<Blob> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<Blob>('/reports/ranking/excel/', {
    params,
    responseType: 'blob',
  })
  return data
}

/**
 * Télécharge les résultats d'une campagne en CSV.
 */
export async function downloadCampaignCSV(campaignId: string): Promise<Blob> {
  const { data } = await apiClient.get<Blob>(
    `/reports/campaigns/${campaignId}/csv/`,
    { responseType: 'blob' }
  )
  return data
}

/**
 * Télécharge le PDF de synthèse d'un enseignant.
 */
export async function downloadTeacherPDF(
  teacherId: string,
  semesterId?: string
): Promise<Blob> {
  const params = semesterId ? { semester_id: semesterId } : undefined
  const { data } = await apiClient.get<Blob>(
    `/reports/teachers/${teacherId}/pdf/`,
    { params, responseType: 'blob' }
  )
  return data
}

/** Utilitaire : déclenche le téléchargement d'un Blob dans le navigateur. */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}