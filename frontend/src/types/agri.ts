export interface HealthResponse {
  status: string;
  database: string;
}

export interface DatasetItem {
  id: number;
  filename: string;
  commodity: string;
  records: number;
  status: string;
}

export interface DatasetUploadResponse {
  message: string;
  dataset_id: number;
  filename: string;
  records_saved: number;
  commodities: string;
  markets: string[];
  validation_info?: {
    required_columns_verified: boolean;
    duplicates_removed: boolean;
    date_range: {
      start: string;
      end: string;
    };
  };
}

export interface DatasetRecord {
  date: string;
  commodity: string;
  market: string;
  modal_price: number;
  arrival_quantity: number;
  is_actual: boolean;
}

export interface DatasetRecordsResponse {
  dataset_id: number;
  total_records: number;
  records: DatasetRecord[];
}

export interface CommodityComparisonItem {
  commodity: string;
  records: number;
  average_price: number;
  min_price: number;
  max_price: number;
  average_arrival: number;
  total_arrival: number;
}

export interface MarketComparisonItem {
  market: string;
  records: number;
  average_price: number;
  average_arrival: number;
  total_arrival: number;
}

export interface PlatformOverviewResponse {
  total_datasets: number;
  total_records: number;
  total_commodities: number;
  total_markets: number;
  commodities: string[];
  markets: string[];
  commodity_comparison: CommodityComparisonItem[];
  market_comparison: MarketComparisonItem[];
}

export interface MarketSummaryItem {
  market: string;
  records: number;
  average_price: number;
  average_arrival: number;
  total_arrival?: number;
  highest_price: number;
  lowest_price: number;
  latest_date: string;
}

export interface MarketSummaryResponse {
  commodity: string;
  market_count: number;
  market_analysis: MarketSummaryItem[];
}

export interface DetailedMarketAnalysisResponse {
  commodity: string;
  market: string;
  record_count: number;
  average_modal_price: number;
  max_modal_price: number;
  min_modal_price: number;
  latest_modal_price: number;
  price_std_dev: number;
  average_arrival_quantity: number;
  total_arrival_quantity: number;
  latest_date: string;
  historical_trend: Array<{
    date: string;
    modal_price: number;
    ma_7: number;
    arrival_quantity: number;
  }>;
}

export interface ForecastEvaluationPoint {
  date: string;
  actual_price: number;
  predicted_price: number;
  naive_baseline_price: number;
}

export interface ForecastFuturePoint {
  date: string;
  predicted_price: number;
  lower_bound: number;
  upper_bound: number;
}

export interface ForecastResponse {
  commodity: string;
  market: string;
  horizon: number;
  sufficient_data: boolean;
  message?: string;
  model_name?: string;
  data_note?: string;
  record_count: number;
  train_size?: number;
  test_size?: number;
  baseline_metrics?: {
    mae: number;
    rmse: number;
  };
  model_metrics?: {
    mae: number;
    rmse: number;
  };
  evaluation_series?: ForecastEvaluationPoint[];
  forecast?: ForecastFuturePoint[];
}

export interface SupplyDemandRequest {
  commodity: string;
  market: string;
  expected_arrivals: number;
  estimated_demand: number;
  opening_stock: number;
  target_closing_stock: number;
  is_user_assumption: boolean;
}

export interface SupplyDemandResponse {
  commodity: string;
  market: string;
  is_user_assumption: boolean;
  assumption_note: string;
  available_supply: number;
  net_market_requirement: number;
  mismatch: number;
  mismatch_percentage: number;
  classification: 'Surplus' | 'Shortage' | 'Balanced';
}

export interface BestMarketRequest {
  commodity: string;
  quantity_quintals: number;
  origin_market: string;
  markets: Array<{
    market: string;
    selling_price: number;
    distance_km: number;
    transport_cost_per_tonne_km: number;
  }>;
}

export interface RankedMarketResult {
  market: string;
  selling_price: number;
  distance_km: number;
  transport_cost_per_tonne_km: number;
  quantity_tonnes: number;
  gross_revenue: number;
  transport_cost: number;
  net_revenue: number;
}

export interface BestMarketResponse {
  data_note: string;
  commodity: string;
  origin_market: string;
  quantity_quintals: number;
  quantity_tonnes: number;
  recommended_market: string;
  explanation: string;
  ranked_markets: RankedMarketResult[];
}

export interface WhatIfRequest {
  commodity: string;
  market: string;
  original_arrivals: number;
  original_demand: number;
  opening_stock: number;
  target_closing_stock: number;
}

export interface WhatIfScenarioItem {
  id: string;
  name: string;
  description: string;
  original_arrivals: number;
  simulated_arrivals: number;
  original_demand: number;
  simulated_demand: number;
  original_mismatch: number;
  original_mismatch_percentage: number;
  original_status: string;
  simulated_mismatch: number;
  simulated_mismatch_percentage: number;
  simulated_status: string;
}

export interface WhatIfResponse {
  commodity: string;
  market: string;
  baseline: {
    available_supply: number;
    net_market_requirement: number;
    mismatch: number;
    mismatch_percentage: number;
    classification: string;
  };
  scenarios: WhatIfScenarioItem[];
  note: string;
}

export type AppRoute = 'home' | 'prediction' | 'markets' | 'intelligence' | 'tools';

export interface PriceHistoryPoint {
  date: string;
  price: number;
  arrival_quantity: number;
  is_actual: boolean;
}

export interface ForecastPoint {
  date: string;
  actualPrice?: number;
  projectedPrice?: number;
  upperBand?: number;
  lowerBand?: number;
  movingAverage?: number;
}

export interface MarketRecommendation {
  market: string;
  score: number;
  averagePrice: number;
  latestPrice: number;
  priceSpreadPct: number;
  averageArrival: number;
  volatilityPct: number;
  actionLabel: 'Best Price Advantage' | 'Balanced Liquidity' | 'Monitor Arrivals';
  reason: string;
}
