/**
 * campaignService.ts
 * apps/campaigns/urls.py → EvaluationCampaignViewSet
 *   GET    /api/campaigns/
 *   POST   /api/campaigns/
 *   GET    /api/campaigns/{id}/
 *   POST   /api/campaigns/{id}/activate/
 *   POST   /api/campaigns/{id}/close/
 *   POST   /api/campaigns/{id}/cancel/
 */
import apiClient from '@/lib/apiClient'
import type { Campaign, CampaignCreatePayload } from '@/types'

export async function getCampaigns(params?: {
  search?: string
  ordering?: string
}): Promise<Campaign[]> {
  const { data } = await apiClient.get<Campaign[]>('/campaigns/', { params })
  return data
}

export async function getCampaign(id: string): Promise<Campaign> {
  const { data } = await apiClient.get<Campaign>(`/campaigns/${id}/`)
  return data
}

export async function createCampaign(payload: CampaignCreatePayload): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>('/campaigns/', payload)
  return data
}

export async function activateCampaign(id: string): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>(`/campaigns/${id}/activate/`)
  return data
}

export async function closeCampaign(id: string): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>(`/campaigns/${id}/close/`)
  return data
}

export async function cancelCampaign(id: string): Promise<Campaign> {
  const { data } = await apiClient.post<Campaign>(`/campaigns/${id}/cancel/`)
  return data
}