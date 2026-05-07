/* ═══════════════════════════════════════════════
   TYPES ALIGNÉS SUR LE BACKEND EDU-EVAL (Django)
═══════════════════════════════════════════════ */

/* ─── AUTH ─────────────────────────────────────────────────── */
export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'DIRECTOR'

export interface User {
  id: string
  email: string
  role: Role
  is_active: boolean
  is_verified: boolean
  teacher_profile_id: string | null
  teacher_name: string | null
  student_profile_id: string | null
  student_name: string | null
  created_at: string
}

export interface LoginResponse {
  access: string
  refresh: string
  user: User
}

export interface LoginPayload {
  email: string
  password: string
}

export interface JWTTokens {
  access: string
  refresh: string
}

/* ─── SYNC ERP ──────────────────────────────────────────────── */
export interface Department {
  id: string
  code: string
  name: string
  description: string | null
  is_active: boolean
  synced_at: string
  created_at: string
}

export interface AcademicSemester {
  id: string
  name: string
  academic_year: string
  start_date: string
  end_date: string
  is_active: boolean
  synced_at: string
  created_at: string
}

export interface Teacher {
  id: string
  university_id: string
  matricule: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  department: string
  department_name: string
  full_name: string
  grade: string | null
  specialty: string | null
  is_active: boolean
  synced_at: string
  created_at: string
}

export interface Student {
  id: string
  university_id: string
  student_code: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  department: string
  department_name: string
  full_name: string
  level: string
  cohort: string
  is_active: boolean
  synced_at: string
  created_at: string
}

export interface Course {
  id: string
  university_id: string
  code: string
  name: string
  description: string | null
  teacher: string
  teacher_name: string
  department: string
  department_name: string
  semester: string
  semester_name: string
  level: string
  cohort: string
  credit: number
  is_active: boolean
  synced_at: string
  created_at: string
}

export interface Enrollment {
  id: string
  student: string
  student_name: string
  student_code: string
  course: string
  course_name: string
  course_code: string
  semester: string
  semester_name: string
  is_active: boolean
  enrolled_at: string
  synced_at: string
  created_at: string
}

export interface SyncLog {
  id: string
  sync_type: 'FULL' | 'PARTIAL' | 'MANUAL'
  status: 'SUCCESS' | 'FAILED' | 'RUNNING'
  teachers_count: number
  students_count: number
  courses_count: number
  enrollments_count: number
  message: string | null
  errors: Record<string, unknown> | null
  started_at: string
  ended_at: string | null
}

/* ─── CAMPAIGNS ─────────────────────────────────────────────── */
export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'CLOSED' | 'CANCELLED'

export interface Campaign {
  id: string
  title: string
  description: string | null
  semester: string
  semester_name: string
  start_date: string
  end_date: string
  status: CampaignStatus
  is_open: boolean
  created_by: string
  created_by_email: string
  created_at: string
  updated_at: string
}

export interface CampaignCreatePayload {
  title: string
  description?: string
  semester: string
  start_date: string
  end_date: string
}

/* ─── EVALUATIONS ───────────────────────────────────────────── */
export type CriteriaCategory =
  | 'PEDAGOGY' | 'CONTENT' | 'BEHAVIOR' | 'AVAILABILITY' | 'ORGANIZATION'

export interface EvaluationCriteria {
  id: string
  name: string
  description: string | null
  category: CriteriaCategory
  weight: string   // DecimalField → string JSON
  is_active: boolean
  version: number
  created_at: string
  updated_at: string
}

export interface EvaluationResponse {
  id: string
  criteria: string
  criteria_name: string
  criteria_category: string
  score: number
  comment: string | null
  created_at: string
}

export interface EvaluationSubmission {
  id: string
  campaign: string
  campaign_title: string
  course: string
  course_name: string
  course_code: string
  teacher_name: string
  student: string
  student_email: string
  status: 'DRAFT' | 'SUBMITTED'
  global_score: string
  submitted_at: string
  created_at: string
  updated_at: string
  responses: EvaluationResponse[]
}

export interface SubmitEvaluationPayload {
  campaign_id: string
  course_id: string
  responses: {
    criteria_id: string
    score: number
    comment?: string
  }[]
}

export interface EvaluableCourse {
  course_id: string
  course_code: string
  course_name: string
  teacher_name: string
  semester_id: string
  semester_name: string
  campaign_id: string
  campaign_title: string
  already_submitted: boolean
}

/* ─── PAGINATION ─────────────────────────────────────────────── */
export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type ListOrPaginated<T> = T[] | PaginatedResponse<T>

/* ─── ERREURS ────────────────────────────────────────────────── */
export interface ApiError {
  detail?: string
  [field: string]: string | string[] | undefined
}