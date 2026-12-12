import { AxiosError } from 'axios';
import { apiClient, ApiError, requestJson } from './api';
import type {
  DatasetItem,
  DatasetRecordsResponse,
  DatasetUploadResponse,
} from '../types/agri';

export const datasetService = {
  getDatasets(): Promise<DatasetItem[]> {
    return requestJson<DatasetItem[]>('/datasets/');
  },

  getDatasetRecords(datasetId: number): Promise<DatasetRecordsResponse> {
    return requestJson<DatasetRecordsResponse>(`/datasets/${datasetId}/records`);
  },

  async uploadDataset(
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<DatasetUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await apiClient.post<DatasetUploadResponse>(
        '/datasets/upload',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total && onProgress) {
              const pct = Math.round(
                (progressEvent.loaded / progressEvent.total) * 100
              );
              onProgress(pct);
            }
          },
        }
      );
      return response.data;
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string; message?: string }>;
      const status = axiosErr.response?.status ?? 0;
      const detail =
        axiosErr.response?.data?.detail ||
        axiosErr.response?.data?.message ||
        axiosErr.message ||
        'CSV upload failed.';
      throw new ApiError(status, detail);
    }
  },
};
