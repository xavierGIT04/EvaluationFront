import apiClient from '@/lib/apiClient'
import type {
  DashboardStats, HeatmapCell, RankingEntry,
  ScoreEvolution, ClusterPoint, BiasEntry
} from '@/types'

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await apiClient.get<DashboardStats>('/analytics/dashboard/')
  return data
}

export async function getHeatmap(params?: { semester?: string }): Promise<HeatmapCell[]> {
  const { data } = await apiClient.get<HeatmapCell[]>('/analytics/heatmap/', { params })
  return data
}

export async function getRanking(params?: {
  department?: string
  semester?: string
  page?: number
}): Promise<RankingEntry[]> {
  const { data } = await apiClient.get<RankingEntry[]>('/analytics/ranking/', { params })
  return data
}

export async function getTrends(): Promise<ScoreEvolution[]> {
  const { data } = await apiClient.get<ScoreEvolution[]>('/analytics/trends/')
  return data
}

export async function getClusters(): Promise<ClusterPoint[]> {
  const { data } = await apiClient.get<ClusterPoint[]>('/analytics/clusters/')
  return data
}

export async function getBiases(): Promise<BiasEntry[]> {
  const { data } = await apiClient.get<BiasEntry[]>('/analytics/biases/')
  return data
}

export async function correctBias(biasId: number): Promise<void> {
  await apiClient.patch(`/analytics/biases/${biasId}/correct/`)
}

export async function retrainClusters(): Promise<{ taskId: string }> {
  const { data } = await apiClient.post<{ taskId: string }>('/ai/retrain/')
  return data
}

export async function getRetrainStatus(taskId: string): Promise<{
  status: 'PENDING' | 'RUNNING' | 'DONE' | 'ERROR'
}> {
  const { data } = await apiClient.get(`/ai/retrain/${taskId}/status/`)
  return data
}
