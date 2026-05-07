/**
 * evalService.ts
 *
 * Endpoints  du backend :
 *   GET  /api/evaluations/criteria/         → liste des critères (ADMIN/DIRECTOR)
 *   POST /api/evaluations/criteria/         → créer un critère
 *   PATCH /api/evaluations/criteria/{id}/   → modifier un critère
 *   GET  /api/evaluations/submissions/      → liste soumissions (filtrée par rôle)
 *   POST /api/evaluations/submissions/      → soumettre une évaluation (STUDENT)
 *   GET  /api/evaluations/my-courses/       → cours évaluables de l'étudiant connecté
 *

 */
import apiClient from '@/lib/apiClient'
import type {
    EvaluationCriteria,
    EvaluationSubmission,
    SubmitEvaluationPayload,
    EvaluableCourse,
} from '@/types'

// ── Critères (ADMIN / DIRECTOR uniquement) ────────────────────

export async function getCriteria(): Promise<EvaluationCriteria[]> {
    const { data } = await apiClient.get<EvaluationCriteria[]>('/evaluations/criteria/')
    return data
}

export async function createCriterion(
    payload: Partial<Omit<EvaluationCriteria, 'id' | 'created_at' | 'updated_at'>>
): Promise<EvaluationCriteria> {
    const { data } = await apiClient.post<EvaluationCriteria>('/evaluations/criteria/', payload)
    return data
}

export async function updateCriterion(
    id: string,
    payload: Partial<Omit<EvaluationCriteria, 'id' | 'created_at' | 'updated_at'>>
): Promise<EvaluationCriteria> {
    const { data } = await apiClient.patch<EvaluationCriteria>(
        `/evaluations/criteria/${id}/`,
        payload
    )
    return data
}

// ── Soumissions ───────────────────────────────────────────────

/**
 * Soumet une évaluation complète pour l'étudiant connecté.
 * Le backend valide : rôle STUDENT, campagne ouverte, inscription active,
 * pas déjà soumis, tous les critères actifs présents.
 *
 * Retourne HTTP 201 + EvaluationSubmission ou HTTP 400 avec le détail de l'erreur.
 */
export async function submitEvaluation(
    payload: SubmitEvaluationPayload
): Promise<EvaluationSubmission> {
    const { data } = await apiClient.post<EvaluationSubmission>(
        '/evaluations/submissions/',
        payload
    )
    return data
}

/**
 * Liste des soumissions — filtrée automatiquement côté backend selon le rôle :
 * - ADMIN/DIRECTOR : toutes les soumissions
 * - STUDENT : ses propres soumissions
 * - TEACHER : soumissions des cours qu'il enseigne
 */
export async function getSubmissions(params?: {
    search?: string
}): Promise<EvaluationSubmission[]> {
    const { data } = await apiClient.get<EvaluationSubmission[]>(
        '/evaluations/submissions/',
        { params }
    )
    return data
}

// ── Cours évaluables (STUDENT uniquement) ────────────────────

/**
 * Retourne les cours évaluables pour l'étudiant connecté.
 * Filtre : campagnes ACTIVE + inscriptions actives de l'étudiant.
 * Inclut already_submitted pour chaque cours.
 */
export async function getMyEvaluableCourses(): Promise<EvaluableCourse[]> {
    const { data } = await apiClient.get<EvaluableCourse[]>('/evaluations/my-courses/')
    return data
}