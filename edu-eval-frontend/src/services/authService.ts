import apiClient, { tokenStorage } from '@/lib/apiClient'
import type { LoginPayload, LoginResponse, User } from '@/types'

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/auth/login/', payload)
  tokenStorage.set({ access: data.access, refresh: data.refresh })
  return data
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>('/auth/me/')
  return data
}

export async function logout() {
  tokenStorage.clear()
}