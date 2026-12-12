import { requestJson } from './api';
import type {
  SupplyDemandRequest,
  SupplyDemandResponse,
  WhatIfRequest,
  WhatIfResponse,
} from '../types/agri';

export const simulationService = {
  analyzeSupplyDemand(payload: SupplyDemandRequest): Promise<SupplyDemandResponse> {
    return requestJson<SupplyDemandResponse>('/supply-demand/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  runWhatIf(payload: WhatIfRequest): Promise<WhatIfResponse> {
    return requestJson<WhatIfResponse>('/simulation/what-if', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
};
