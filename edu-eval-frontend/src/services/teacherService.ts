import apiClient from '@/lib/apiClient'
import type {
  Teacher, TeacherDashboard, Recommendation,
  AttendanceRecord, PaginatedResponse
} from '@/types'

export async function getTeachers(params?: {
  department?: string
  semester?: string
  page?: number
}): Promise<PaginatedResponse<Teacher>> {
  const { data } = await apiClient.get<PaginatedResponse<Teacher>>('/teachers/', { params })
  return data
}

export async function getTeacherDashboard(id: number): Promise<TeacherDashboard> {
  const { data } = await apiClient.get<TeacherDashboard>(`/teachers/${id}/dashboard/`)
  return data
}

export async function getMyDashboard(): Promise<TeacherDashboard> {
  const { data } = await apiClient.get<TeacherDashboard>('/teachers/me/dashboard/')
  return data
}

export async function getAttendance(teacherId?: number): Promise<AttendanceRecord[]> {
  const url = teacherId ? `/teachers/${teacherId}/attendance/` : '/teachers/me/attendance/'
  const { data } = await apiClient.get<AttendanceRecord[]>(url)
  return data
}

export async function submitSelfEval(scores: Record<string, number>): Promise<void> {
  await apiClient.post('/evaluations/self-eval/', { scores })
}

export async function submitJustification(payload: {
  date: string
  type: 'ABSENT' | 'LATE'
  reason: string
}): Promise<void> {
  await apiClient.post('/teachers/me/attendance/justify/', payload)
}

export async function markRecommendationDone(recoId: number): Promise<void> {
  await apiClient.patch(`/teachers/me/recommendations/${recoId}/`, { isDone: true })
}

export async function getRecommendations(): Promise<Recommendation[]> {
  const { data } = await apiClient.get<Recommendation[]>('/teachers/me/recommendations/')
  return data
}
