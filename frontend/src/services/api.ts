import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { HealthResponse } from '../types/agri';

/**
 * Uses VITE_API_BASE_URL if explicitly set (e.g. http://127.0.0.1:8000),
 * or falls back to `/api` (proxied to http://127.0.0.1:8000 by Vite).
 */
export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
});

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const config: AxiosRequestConfig = {
      url: path,
      method: (init?.method as AxiosRequestConfig['method']) || 'GET',
      data: init?.body,
      headers: init?.headers as Record<string, string> | undefined,
    };
    const response = await apiClient.request<T>(config);
    return response.data;
  } catch (err) {
    const axiosErr = err as AxiosError<{ detail?: string; message?: string }>;
    const status = axiosErr.response?.status ?? 0;
    const detail =
      axiosErr.response?.data?.detail ||
      axiosErr.response?.data?.message ||
      axiosErr.message ||
      'Unable to reach FastAPI backend.';
    throw new ApiError(status, detail);
  }
}

export function getHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/health');
}
