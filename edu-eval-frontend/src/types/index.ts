/**
 * types/index.ts — CORRECTIONS
 *
 * Diff des problèmes résolus :
 * 1. SubmitEvaluationPayload : criteria_id était présent mais le commentaire
 *    disait "criteria" — le backend attend bien "criteria_id" dans le JSON.
 *    Le type était correct MAIS types/index.ts avait un commentaire incorrect.
 *    → Confirmé et clarifié.
 *
 * 2. DashboardStats : le backend ne retourne PAS activeAlerts ni deltaPrev
 *    directement → ces champs doivent être calculés côté service.
 *    On garde le type plat pour le frontend, l'adaptateur dans analyticsService
 *    s'en charge.
 *
 * 3. ScoreEvolution : ajout du champ count (optionnel) pour les tendances.
 *
 * 4. Ajout des types pour les nouvelles pages :
 *    - AuditLog · Notification · AttendanceRecordFull · AttendanceAlertFull
 *    - ClusteringResultFull · BiasResultFull · ReportRequest
 *
 * 5. Ajout du type Teacher avec la propriété full_name (property Django).
 *
 * Note : Ce fichier REMPLACE complètement edu-eval-frontend/src/types/index.ts
 */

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
    weight: string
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

/**
 * Payload pour POST /api/evaluations/submissions/
 * Le backend attend "criteria_id" (UUID) dans chaque réponse.
 */
export interface SubmitEvaluationPayload {
    campaign_id: string
    course_id: string
    responses: Array<{
        criteria_id: string  // UUID du critère — confirmé avec le backend serializer
        score: number        // 1 à 5
        comment?: string
    }>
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

/* ─── ANALYTICS ──────────────────────────────────────────────── */

/**
 * DashboardStats — format plat pour le frontend.
 * Produit par analyticsService.adaptDashboardStats() depuis la réponse backend.
 */
export interface DashboardStats {
    totalEvaluated: number
    responseRate: number
    globalScore: number
    activeAlerts: number       // calculé côté service (0 par défaut si non fourni)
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
    global_score: number      // mappé depuis avg_score backend
    submissions_count: number // mappé depuis eval_count backend
}

export interface ScoreEvolution {
    period: string           // mappé depuis semester_name backend
    score: number            // mappé depuis avg_score backend
    count?: number           // mappé depuis eval_count backend
}

/* ─── AUDIT LOG ──────────────────────────────────────────────── */
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'ACCESS'

export interface AuditLog {
    id: string
    user: string | null
    user_email: string | null
    action: AuditAction
    resource: string
    resource_id: string | null
    detail: string | null
    ip_address: string | null
    timestamp: string
}

/* ─── NOTIFICATIONS ──────────────────────────────────────────── */
export type NotifType =
  | 'CAMPAIGN_OPEN' | 'CAMPAIGN_REMINDER' | 'CAMPAIGN_CLOSED'
  | 'ATTENDANCE_ALERT' | 'SCORE_PUBLISHED' | 'SYSTEM'

export type NotifChannel = 'IN_APP' | 'EMAIL' | 'SMS' | 'PUSH'
export type NotifStatus = 'PENDING' | 'SENT' | 'FAILED' | 'READ'

export interface Notification {
    id: string
    notif_type: NotifType
    channel: NotifChannel
    status: NotifStatus
    title: string
    message: string
    related_resource: string | null
    related_resource_id: string | null
    payload: Record<string, unknown>
    sent_at: string | null
    read_at: string | null
    created_at: string
}

/* ─── ATTENDANCE ─────────────────────────────────────────────── */
export type AttendanceStatus = 'ON_TIME' | 'LATE' | 'ABSENT'

export interface AttendanceRecordFull {
    id: string
    teacher: string
    teacher_name: string
    teacher_matricule: string
    course: string
    course_code: string
    course_name: string
    scheduled_at: string
    actual_at: string | null
    status: AttendanceStatus
    delay_minutes: number
    justification: string | null
    is_justified: boolean
    created_at: string
    updated_at: string
}

export type AlertType = 'LATE_THRESHOLD' | 'ABSENCE_THRESHOLD'
export type AlertStatus = 'PENDING' | 'SENT' | 'RESOLVED'

export interface AttendanceAlertFull {
    id: string
    teacher: string
    teacher_name: string
    alert_type: AlertType
    status: AlertStatus
    period: string
    count: number
    message: string | null
    created_at: string
    resolved_at: string | null
}

/* ─── AI / IA ────────────────────────────────────────────────── */
export interface ClusterTeacher {
    teacher_id: string
    teacher_name: string
    score: number
}

export interface Cluster {
    cluster_id: number
    centroid: number[]
    label: 'Excellent' | 'Satisfaisant' | 'À améliorer'
    teachers: ClusterTeacher[]
    size: number
}

export interface ClusteringResultFull {
    id: string
    k: number
    clusters: Cluster[]
}

export interface BiasEntry {
    teacher_id: string
    teacher_name: string
    criteria_id: string
    criteria_name: string
    avg_score: number
    z_score: number
    is_outlier: boolean
    direction: 'above' | 'below'
}

export interface BiasResultFull {
    id: string
    results: BiasEntry[]
}

/* ─── REPORTS ────────────────────────────────────────────────── */
export type ReportType = 'TEACHER_SUMMARY' | 'CAMPAIGN_RESULTS' | 'ATTENDANCE' | 'RANKING'
export type ReportFormat = 'PDF' | 'EXCEL' | 'CSV'
export type ReportStatus = 'PENDING' | 'GENERATING' | 'DONE' | 'FAILED'

export interface ReportRequest {
    id: string
    report_type: ReportType
    format: ReportFormat
    status: ReportStatus
    params: Record<string, unknown>
    error: string | null
    created_at: string
    done_at: string | null
}

/* ─── TEACHER DASHBOARD (backend endpoint) ───────────────────── */
export interface TeacherCriteriaAvg {
    criteria__id: string
    criteria__name: string
    criteria__category: string
    average_score: number
    total_responses: number
}

export interface TeacherCourseAvg {
    course__id: string
    course__code: string
    course__name: string
    total_evaluations: number
    average_score: number
}

export interface TeacherRecentComment {
    criteria__name: string
    comment: string
    created_at: string
    submission__course__name: string
}

/** Correspond à GET /api/evaluations/teacher-dashboard/ */
export interface TeacherDashboardData {
    teacher_name: string
    teacher_email: string
    total_evaluations: number
    global_average: number
    criteria_averages: TeacherCriteriaAvg[]
    evaluated_courses: TeacherCourseAvg[]
    recent_comments: TeacherRecentComment[]
}

/* ─── Anciens types gardés pour compatibilité ───────────────── */
export interface ClusterPoint {
    teacher_id: string
    teacher_name: string
    x: number
    y: number
    cluster: number
    score: number
}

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
export function getUserDisplayName(user: User): string {
    return user.teacher_name ?? user.student_name ?? user.email
}

export function getUserInitials(user: User): string {
    const name = getUserDisplayName(user)
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    }
    return name.slice(0, 2).toUpperCase()
}