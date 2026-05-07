/**
 * syncService.ts
 * apps/sync/urls.py → toutes les routes /api/sync/
 *   /api/sync/departments/
 *   /api/sync/semesters/
 *   /api/sync/teachers/
 *   /api/sync/students/
 *   /api/sync/courses/
 *   /api/sync/enrollments/
 *   /api/sync/logs/           (ReadOnly)
 */
import apiClient from '@/lib/apiClient'
import type {
  Department, AcademicSemester, Teacher, Student,
  Course, Enrollment, SyncLog,
} from '@/types'

// ── Départements ─────────────────────────────────────────────────
export async function getDepartments(params?: { search?: string }): Promise<Department[]> {
  const { data } = await apiClient.get<Department[]>('/sync/departments/', { params })
  return data
}

// ── Semestres ─────────────────────────────────────────────────────
export async function getSemesters(params?: { search?: string }): Promise<AcademicSemester[]> {
  const { data } = await apiClient.get<AcademicSemester[]>('/sync/semesters/', { params })
  return data
}

export async function getActiveSemester(): Promise<AcademicSemester | null> {
  const semesters = await getSemesters()
  return semesters.find(s => s.is_active) ?? null
}

// ── Enseignants ───────────────────────────────────────────────────
export async function getTeachers(params?: {
  search?: string
  ordering?: string
}): Promise<Teacher[]> {
  const { data } = await apiClient.get<Teacher[]>('/sync/teachers/', { params })
  return data
}

export async function getTeacher(id: string): Promise<Teacher> {
  const { data } = await apiClient.get<Teacher>(`/sync/teachers/${id}/`)
  return data
}

// ── Étudiants ─────────────────────────────────────────────────────
export async function getStudents(params?: {
  search?: string
  ordering?: string
}): Promise<Student[]> {
  const { data } = await apiClient.get<Student[]>('/sync/students/', { params })
  return data
}

// ── Cours ─────────────────────────────────────────────────────────
export async function getCourses(params?: {
  search?: string
  ordering?: string
}): Promise<Course[]> {
  const { data } = await apiClient.get<Course[]>('/sync/courses/', { params })
  return data
}

// ── Inscriptions ──────────────────────────────────────────────────
export async function getEnrollments(params?: {
  search?: string
}): Promise<Enrollment[]> {
  const { data } = await apiClient.get<Enrollment[]>('/sync/enrollments/', { params })
  return data
}

// ── Logs de synchro ───────────────────────────────────────────────
export async function getSyncLogs(): Promise<SyncLog[]> {
  const { data } = await apiClient.get<SyncLog[]>('/sync/logs/')
  return data
}