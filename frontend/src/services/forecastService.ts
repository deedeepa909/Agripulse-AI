import { requestJson } from './api';
import type { ForecastResponse } from '../types/agri';

export const forecastService = {
  predictPrice(
    commodity: string,
    market: string,
    horizon: 3 | 5 | 7 = 7,
    datasetId?: number | null
  ): Promise<ForecastResponse> {
    const qs = new URLSearchParams({
      commodity,
      market,
      horizon: String(horizon),
    });
    if (datasetId !== undefined && datasetId !== null) {
      qs.set('dataset_id', String(datasetId));
    }
    return requestJson<ForecastResponse>(`/forecasting/predict?${qs.toString()}`);
  },
};
