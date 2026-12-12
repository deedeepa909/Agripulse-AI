import { requestJson } from './api';
import type {
  DetailedMarketAnalysisResponse,
  MarketSummaryResponse,
  PlatformOverviewResponse,
  PriceHistoryPoint,
} from '../types/agri';

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      qs.set(k, String(v));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const marketService = {
  getOverview(datasetId?: number | null): Promise<PlatformOverviewResponse> {
    return requestJson<PlatformOverviewResponse>(
      `/markets/overview${buildQuery({ dataset_id: datasetId })}`
    );
  },

  getCommodities(datasetId?: number | null): Promise<{ commodities: string[] }> {
    return requestJson<{ commodities: string[] }>(
      `/markets/commodities${buildQuery({ dataset_id: datasetId })}`
    );
  },

  getLocations(
    commodity?: string,
    datasetId?: number | null
  ): Promise<{ markets: string[] }> {
    return requestJson<{ markets: string[] }>(
      `/markets/locations${buildQuery({ commodity, dataset_id: datasetId })}`
    );
  },

  getSummary(
    commodity: string,
    datasetId?: number | null
  ): Promise<MarketSummaryResponse> {
    return requestJson<MarketSummaryResponse>(
      `/markets/summary${buildQuery({ commodity, dataset_id: datasetId })}`
    );
  },

  getHistory(
    commodity: string,
    market: string,
    datasetId?: number | null
  ): Promise<{ commodity: string; market: string; total_records: number; history: PriceHistoryPoint[] }> {
    return requestJson(
      `/markets/history${buildQuery({ commodity, market, dataset_id: datasetId })}`
    );
  },

  getDetailedAnalysis(
    commodity: string,
    market: string,
    datasetId?: number | null
  ): Promise<DetailedMarketAnalysisResponse> {
    return requestJson<DetailedMarketAnalysisResponse>(
      `/markets/analysis${buildQuery({ commodity, market, dataset_id: datasetId })}`
    );
  },
};
