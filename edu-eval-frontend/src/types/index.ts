/* ═══════════════════════════════════════════════
   TYPES ALIGNÉS SUR LE BACKEND EDU-EVAL (Django)
   Mis à jour pour coller exactement aux sérialiseurs DRF
═══════════════════════════════════════════════ */

/* ─── AUTH ─────────────────────────────────────────────────── */
export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'DIRECTOR'

/**
 * Correspond à UserSerializer du backend.
 */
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

/** Retourné par POST /api/auth/login/ */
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

/** Correspond à TeacherSyncSerializer */
export interface Teacher {
    id: string
    university_id: string
    matricule: string
    first_name: string
    last_name: string
    email: string
    phone: string | null
    department: string        // UUID FK
    department_name: string   // champ annoté read_only
    full_name: string         // property Django
    grade: string | null
    specialty: string | null
    is_active: boolean
    synced_at: string
    created_at: string
}

/** Correspond à StudentSyncSerializer */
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

/** Correspond à CourseSyncSerializer */
export interface Course {
    id: string
    university_id: string
    code: string
    name: string
    description: string | null
    teacher: string           // UUID FK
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

/** Correspond à StudentCourseEnrollmentSerializer */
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

/** Correspond à SyncLogSerializer */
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

/** Correspond à EvaluationCampaignSerializer */
export interface Campaign {
    id: string
    title: string
    description: string | null
    semester: string          // UUID FK
    semester_name: string
    start_date: string        // ISO datetime
    end_date: string
    status: CampaignStatus
    is_open: boolean          // property calculée côté Django
    created_by: string        // UUID FK User
    created_by_email: string
    created_at: string
    updated_at: string
}

export interface CampaignCreatePayload {
    title: string
    description?: string
    semester: string          // UUID du semestre
    start_date: string        // ISO datetime
    end_date: string
}

/* ─── EVALUATIONS ───────────────────────────────────────────── */
export type CriteriaCategory =
    | 'PEDAGOGY' | 'CONTENT' | 'BEHAVIOR' | 'AVAILABILITY' | 'ORGANIZATION'

/** Correspond à EvaluationCriteriaSerializer */
export interface EvaluationCriteria {
    id: string
    name: string
    description: string | null
    category: CriteriaCategory
    weight: string            // DecimalField sérialisé en string par DRF
    is_active: boolean
    version: number
    created_at: string
    updated_at: string
}

/** Correspond à EvaluationResponseSerializer (lecture) */
export interface EvaluationResponse {
    id: string
    criteria: string          // UUID FK
    criteria_name: string
    criteria_category: string
    score: number
    comment: string | null
    created_at: string
}

/** Correspond à EvaluationSubmissionSerializer (lecture) */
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
    global_score: string      // DecimalField → string
    submitted_at: string
    created_at: string
    updated_at: string
    responses: EvaluationResponse[]
}

/**
 * Payload pour POST /api/evaluations/submissions/
 * Correspond à EvaluationSubmissionCreateSerializer
 */
export interface SubmitEvaluationPayload {
  campaign_id: string       // UUID
  course_id: string         // UUID
  responses: {
    criteria_id: string        // <--- CHANGÉ : criteria au lieu de criteria_id
    score: number           // 1-5
    comment?: string
  }[]
}

/**
 * Retourné par GET /api/evaluations/my-courses/
 * Correspond à MyEvaluableCourseSerializer
 */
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

/* ─── ANALYTICS (à implémenter côté backend) ─────────────────── */
/**
 * Ces types sont utilisés par analyticsService.ts.
 * Les endpoints /api/analytics/* ne sont pas encore implémentés
 * dans le backend — structure anticipée pour la V1.
 */
export interface DashboardStats {
    totalEvaluated: number
    responseRate: number
    globalScore: number
    activeAlerts: number
    deltaPrev: {
        totalEvaluated: number
        responseRate: number
        globalScore: number
        activeAlerts: number
    }
}

export interface HeatmapCell {
    department: string
    criterion: string
    score: number
}

export interface RankingEntry {
    teacher_id: string
    teacher_name: string
    department: string
    global_score: number
    submissions_count: number
}

export interface ScoreEvolution {
    period: string
    score: number
    department?: string
}

export interface ClusterPoint {
    teacher_id: string
    teacher_name: string
    x: number
    y: number
    cluster: number
    score: number
}

export interface BiasEntry {
    id: number
    teacher_id: string
    teacher_name: string
    bias_type: string
    severity: 'LOW' | 'MEDIUM' | 'HIGH'
    detected_at: string
    corrected: boolean
}

/* ─── TEACHER DASHBOARD (à implémenter côté backend) ──────────── */
export interface AttendanceRecord {
    id: number
    date: string
    type: 'ABSENT' | 'LATE' | 'PRESENT'
    justified: boolean
    reason: string | null
}

export interface Recommendation {
    id: number
    text: string
    category: string
    is_done: boolean
    created_at: string
}

export interface TeacherDashboard {
    teacher: Teacher
    global_score: number
    scores_by_category: Record<CriteriaCategory, number>
    submissions_count: number
    attendance: AttendanceRecord[]
    recommendations: Recommendation[]
}

/* ─── PAGINATION ─────────────────────────────────────────────── */
export interface PaginatedResponse<T> {
    count: number
    next: string | null
    previous: string | null
    results: T[]
}

export type ListOrPaginated<T> = T[] | PaginatedResponse<T>

/* ─── ERREURS DRF ────────────────────────────────────────────── */
export interface ApiError {
    detail?: string
    [field: string]: string | string[] | undefined
}

/* ─── HELPERS ────────────────────────────────────────────────── */
/**
 * Retourne le nom d'affichage d'un utilisateur selon son rôle.
 * Utilise teacher_name ou student_name car User n'a pas firstName/lastName.
 */
export function getUserDisplayName(user: User): string {
    if (user.teacher_name) return user.teacher_name
    if (user.student_name) return user.student_name
    return user.email
}

/**
 * Retourne les initiales d'un User pour l'avatar.
 */
export function getUserInitials(user: User): string {
    const name = getUserDisplayName(user)
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
}