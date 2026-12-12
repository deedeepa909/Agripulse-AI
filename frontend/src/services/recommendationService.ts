import { requestJson } from './api';
import type { BestMarketRequest, BestMarketResponse } from '../types/agri';

export const recommendationService = {
  getBestMarket(payload: BestMarketRequest): Promise<BestMarketResponse> {
    return requestJson<BestMarketResponse>('/recommendations/best-market', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
