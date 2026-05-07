/**
 * evalService.ts
 * apps/evaluations/urls.py :
 *   GET  /api/evaluations/criteria/              → EvaluationCriteriaViewSet (ADMIN/DIRECTOR)
 *   POST /api/evaluations/submissions/            → EvaluationSubmissionViewSet.create
 *   GET  /api/evaluations/submissions/            → liste (filtrée par rôle)
 *   GET  /api/evaluations/my-courses/             → MyEvaluableCoursesAPIView (STUDENT)
 */
import apiClient from '@/lib/apiClient'
import type {
  EvaluationCriteria,
  EvaluationSubmission,
  SubmitEvaluationPayload,
  EvaluableCourse,
} from '@/types'

// ── Critères (admin/director uniquement) ─────────────────────────
export async function getCriteria(): Promise<EvaluationCriteria[]> {
  const { data } = await apiClient.get<EvaluationCriteria[]>('/evaluations/criteria/')
  return data
}

export async function createCriterion(payload: Partial<EvaluationCriteria>): Promise<EvaluationCriteria> {
  const { data } = await apiClient.post<EvaluationCriteria>('/evaluations/criteria/', payload)
  return data
}

export async function updateCriterion(id: string, payload: Partial<EvaluationCriteria>): Promise<EvaluationCriteria> {
  const { data } = await apiClient.patch<EvaluationCriteria>(`/evaluations/criteria/${id}/`, payload)
  return data
}

// ── Soumission d'évaluation (étudiant) ───────────────────────────
// Le backend valide : rôle STUDENT, campagne ouverte, inscription, pas déjà soumis,
// tous les critères actifs présents
export async function submitEvaluation(payload: SubmitEvaluationPayload): Promise<EvaluationSubmission> {
  const { data } = await apiClient.post<EvaluationSubmission>('/evaluations/submissions/', payload)
  return data
}

// ── Liste des soumissions (filtrée côté backend selon le rôle) ───
export async function getSubmissions(params?: {
  search?: string
}): Promise<EvaluationSubmission[]> {
  const { data } = await apiClient.get<EvaluationSubmission[]>('/evaluations/submissions/', { params })
  return data
}

// ── Cours évaluables pour l'étudiant connecté ────────────────────
// GET /api/evaluations/my-courses/
// Retourne uniquement les cours des campagnes ACTIVE + inscriptions de l'étudiant
export async function getMyEvaluableCourses(): Promise<EvaluableCourse[]> {
  const { data } = await apiClient.get<EvaluableCourse[]>('/evaluations/my-courses/')
  return data
}