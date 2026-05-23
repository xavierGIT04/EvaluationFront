import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { Role } from '@/types'
import AdminLayout from '@/components/layout/AdminLayout'
import TeacherLayout from '@/components/layout/TeacherLayout'
import StudentLayout from '@/components/layout/StudentLayout'
import PageLoader from '@/components/ui/PageLoader'
import DepartmentList from '@/pages/admin/DepartmentList'
import SemesterList from "@/pages/admin/SemesterList";
import EnrollmentList from "@/pages/admin/EnrollmentList";
import DirectorLayout from '@/components/layout/DirectorLayout'

// ── Pages lazy ───────────────────────────────────────────────────
const LoginPage          = lazy(() => import('@/pages/auth/LoginPage'))

// Admin
const AdminDashboard     = lazy(() => import('@/pages/admin/AdminDashboard'))
const TeacherList        = lazy(() => import('@/pages/admin/TeacherList'))
const StudentList        = lazy(() => import('@/pages/admin/Studentlist'))
const CourseList         = lazy(() => import('@/pages/admin/Courselist'))
const CampaignList       = lazy(() => import('@/pages/admin/CampaignList'))
const EvalCriteriaAdmin  = lazy(() => import('@/pages/admin/EvalCriteriaadmin'))
const UserManagement     = lazy(() => import('@/pages/admin/Usermanagement'))
const SyncLogsPage       = lazy(() => import('@/pages/admin/Synclogspage'))
const Analytics       = lazy(() => import('@/pages/admin/Analytics'))
const Cluster       = lazy(() => import('@/pages/admin/Clusters'))
const Biases       = lazy(() => import('@/pages/admin/Biases'))

// Teacher
const TeacherProfile     = lazy(() => import('@/pages/teacher/TeacherProfile'))
const TeacherSubmissions = lazy(() => import('@/pages/teacher/Teachersubmissions'))

// Student
const StudentCourses     = lazy(() => import('@/pages/student/StudentCourses'))
const EvalForm           = lazy(() => import('@/pages/student/Evalform'))
const EvalSuccess        = lazy(() => import('@/pages/student/EvalSuccess'))

// Director
const DirectorDashboard  = lazy(() => import('@/pages/director/DirectorDashboard'))

// ── Guard ─────────────────────────────────────────────────────────
function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />
  return <>{children}</>
}

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

export default function AppRouter() {
  return (
    <Routes>
      {/* ── Auth (public) ──────────────────────────────────────── */}
      <Route path="/login" element={<Lazy><LoginPage /></Lazy>} />

      {/* ── ADMIN ──────────────────────────────────────────────── */}
      <Route
        path="/admin"
        element={<RequireAuth roles={['ADMIN']}><AdminLayout /></RequireAuth>}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"  element={<Lazy><AdminDashboard /></Lazy>} />
        <Route path="teachers"   element={<Lazy><TeacherList /></Lazy>} />
        <Route path="departments"   element={<Lazy><DepartmentList /></Lazy>} />
        <Route path="semestres"   element={<Lazy><SemesterList /></Lazy>} />
        <Route path="students"   element={<Lazy><StudentList /></Lazy>} />
        <Route path="courses"    element={<Lazy><CourseList /></Lazy>} />
        <Route path="enrollement"    element={<Lazy><EnrollmentList /></Lazy>} />
        <Route path="campaigns"  element={<Lazy><CampaignList /></Lazy>} />
        <Route path="criteria"   element={<Lazy><EvalCriteriaAdmin /></Lazy>} />
        <Route path="users"      element={<Lazy><UserManagement /></Lazy>} />
        <Route path="sync-logs"  element={<Lazy><SyncLogsPage /></Lazy>} />
        <Route path="analytics"  element={<Lazy><Analytics /></Lazy>} />
        <Route path="cluster"  element={<Lazy><Cluster /></Lazy>} />
        <Route path="Biases"  element={<Lazy><Biases /></Lazy>} />
      </Route>

      {/* ── TEACHER ────────────────────────────────────────────── */}
      <Route
        path="/teacher"
        element={<RequireAuth roles={['TEACHER']}><TeacherLayout /></RequireAuth>}
      >
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile"     element={<Lazy><TeacherProfile /></Lazy>} />
        <Route path="evaluations" element={<Lazy><TeacherSubmissions /></Lazy>} />
      </Route>

      {/* ── STUDENT ────────────────────────────────────────────── */}
      <Route
        path="/student"
        element={<RequireAuth roles={['STUDENT']}><StudentLayout /></RequireAuth>}
      >
        <Route index element={<Navigate to="courses" replace />} />
        <Route path="courses"  element={<Lazy><StudentCourses /></Lazy>} />
        <Route path="eval/:campaignId/:courseId" element={<Lazy><EvalForm /></Lazy>} />
        <Route path="eval/success" element={<Lazy><EvalSuccess /></Lazy>} />
      </Route>

      {/* ── DIRECTOR ───────────────────────────────────────────── */}
      <Route
        path="/director"
        element={<RequireAuth roles={['DIRECTOR']}><DirectorLayout /></RequireAuth>}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Lazy><DirectorDashboard /></Lazy>} />
        <Route path="campaigns" element={<Lazy><CampaignList /></Lazy>} />
        <Route path="analytics"  element={<Lazy><Analytics /></Lazy>} />
        <Route path="cluster"  element={<Lazy><Cluster /></Lazy>} />
        <Route path="Biases"  element={<Lazy><Biases /></Lazy>} />

      </Route>

      {/* ── Fallbacks ──────────────────────────────────────────── */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/unauthorized" element={
        <div className="min-h-screen flex items-center justify-center bg-cream">
          <div className="text-center p-10">
            <div className="text-5xl mb-4">🚫</div>
            <h1 className="font-display text-2xl font-bold text-navy mb-2">Accès refusé</h1>
            <p className="text-slate-custom text-sm">Vous n'avez pas les droits pour cette page.</p>
          </div>
        </div>
      } />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}