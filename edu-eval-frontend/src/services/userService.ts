/**
 * userService.ts
 * apps/authentication/urls.py → UserViewSet (ADMIN uniquement)
 *   GET    /api/auth/users/
 *   POST   /api/auth/users/
 *   GET    /api/auth/users/{id}/
 *   PATCH  /api/auth/users/{id}/
 *   DELETE /api/auth/users/{id}/
 */
import apiClient from '@/lib/apiClient'
import type { User, Role } from '@/types'

export interface CreateUserPayload {
  email: string
  password: string
  role: Role
  teacher_profile_id?: string
  student_profile_id?: string
  is_active?: boolean
  is_verified?: boolean
}

export async function getUsers(params?: {
  search?: string
  ordering?: string
}): Promise<User[]> {
  const { data } = await apiClient.get<User[]>('/auth/users/', { params })
  return data
}

export async function createUser(payload: CreateUserPayload): Promise<User> {
  const { data } = await apiClient.post<User>('/auth/users/', payload)
  return data
}

export async function updateUser(id: string, payload: Partial<CreateUserPayload>): Promise<User> {
  const { data } = await apiClient.patch<User>(`/auth/users/${id}/`, payload)
  return data
}

export async function deleteUser(id: string): Promise<void> {
  await apiClient.delete(`/auth/users/${id}/`)
}