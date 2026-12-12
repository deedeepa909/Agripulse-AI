import type {
  DatasetRecord,
  ForecastPoint,
  MarketRecommendation,
  MarketSummaryItem,
  PriceHistoryPoint,
} from '../types/agri';

export function deriveCommoditiesFromRecords(records: DatasetRecord[]): string[] {
  return Array.from(new Set(records.map((r) => r.commodity))).sort();
}

export function deriveMarketsFromRecords(
  records: DatasetRecord[],
  commodity?: string
): string[] {
  const filtered = commodity
    ? records.filter((r) => r.commodity.toLowerCase() === commodity.toLowerCase())
    : records;
  return Array.from(new Set(filtered.map((r) => r.market))).sort();
}

export function deriveMarketSummariesFromRecords(
  records: DatasetRecord[],
  commodity: string
): MarketSummaryItem[] {
  const filtered = records.filter(
    (r) => r.commodity.toLowerCase() === commodity.toLowerCase()
  );
  const byMarket = new Map<string, DatasetRecord[]>();

  for (const rec of filtered) {
    const list = byMarket.get(rec.market) ?? [];
    list.push(rec);
    byMarket.set(rec.market, list);
  }

  return Array.from(byMarket.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([market, rows]) => {
      const prices = rows.map((r) => r.modal_price);
      const arrivals = rows.map((r) => r.arrival_quantity);
      const dates = rows.map((r) => r.date).sort();

      const avgPrice = prices.reduce((s, p) => s + p, 0) / rows.length;
      const avgArrival = arrivals.reduce((s, a) => s + a, 0) / rows.length;

      return {
        market,
        records: rows.length,
        average_price: Number(avgPrice.toFixed(2)),
        average_arrival: Number(avgArrival.toFixed(2)),
        highest_price: Number(Math.max(...prices).toFixed(2)),
        lowest_price: Number(Math.min(...prices).toFixed(2)),
        latest_date: dates[dates.length - 1] ?? '',
      };
    });
}

export function derivePriceHistoryFromRecords(
  records: DatasetRecord[],
  commodity: string,
  market: string
): PriceHistoryPoint[] {
  return records
    .filter(
      (r) =>
        r.commodity.toLowerCase() === commodity.toLowerCase() &&
        r.market.toLowerCase() === market.toLowerCase()
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({
      date: r.date,
      price: r.modal_price,
      arrival_quantity: r.arrival_quantity,
      is_actual: r.is_actual,
    }));
}

export function formatINR(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function calculateMovingAverage(
  points: PriceHistoryPoint[],
  windowSize = 7
): Array<PriceHistoryPoint & { ma: number }> {
  return points.map((point, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const slice = points.slice(start, index + 1);
    const avg = slice.reduce((sum, item) => sum + item.price, 0) / slice.length;
    return {
      ...point,
      ma: Number(avg.toFixed(2)),
    };
  });
}

export function computePriceMetrics(points: PriceHistoryPoint[]) {
  if (points.length === 0) {
    return {
      latestPrice: 0,
      previousPrice: 0,
      changePct: 0,
      sevenDayAvg: 0,
      thirtyDayAvg: 0,
      minPrice: 0,
      maxPrice: 0,
      volatilityPct: 0,
      totalArrivals: 0,
      avgArrival: 0,
    };
  }

  const latest = points[points.length - 1];
  const previous = points.length > 1 ? points[points.length - 2] : latest;
  const changePct =
    previous.price > 0 ? ((latest.price - previous.price) / previous.price) * 100 : 0;

  const last7 = points.slice(-7);
  const last30 = points.slice(-30);
  const sevenDayAvg = last7.reduce((s, p) => s + p.price, 0) / last7.length;
  const thirtyDayAvg = last30.reduce((s, p) => s + p.price, 0) / last30.length;

  const prices = points.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const mean = prices.reduce((s, p) => s + p, 0) / prices.length;
  const variance =
    prices.reduce((s, p) => s + Math.pow(p - mean, 2), 0) / prices.length;
  const stdDev = Math.sqrt(variance);
  const volatilityPct = mean > 0 ? (stdDev / mean) * 100 : 0;

  const totalArrivals = points.reduce((s, p) => s + p.arrival_quantity, 0);
  const avgArrival = totalArrivals / points.length;

  return {
    latestPrice: latest.price,
    previousPrice: previous.price,
    changePct,
    sevenDayAvg,
    thirtyDayAvg,
    minPrice,
    maxPrice,
    volatilityPct,
    totalArrivals,
    avgArrival,
  };
}

/**
 * Pearson correlation between arrival_quantity and modal price in actual history.
 * Negative values indicate higher arrivals coincide with softer prices.
 */
export function computeSupplyPriceCorrelation(points: PriceHistoryPoint[]): number {
  if (points.length < 3) return 0;
  const n = points.length;
  const meanX = points.reduce((s, p) => s + p.arrival_quantity, 0) / n;
  const meanY = points.reduce((s, p) => s + p.price, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (const p of points) {
    const dx = p.arrival_quantity - meanX;
    const dy = p.price - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }

  const denom = Math.sqrt(denX * denY);
  return denom === 0 ? 0 : Number((num / denom).toFixed(3));
}

/**
 * Client-side statistical linear + moving-average trend projection from actual historical records.
 * Clearly presented in UI as a statistical trend estimate, not a backend ML model output.
 */
export function buildStatisticalTrendProjection(
  points: PriceHistoryPoint[],
  horizonDays: number
): ForecastPoint[] {
  if (points.length === 0) return [];

  const recent = points.slice(-60);
  const withMa = calculateMovingAverage(recent, 7);

  // Fit simple linear regression on last 30 points
  const fitWindow = recent.slice(-30);
  const n = fitWindow.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  fitWindow.forEach((p, idx) => {
    sumX += idx;
    sumY += p.price;
    sumXY += idx * p.price;
    sumXX += idx * idx;
  });

  const denom = n * sumXX - sumX * sumX;
  const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
  const intercept = n > 0 ? (sumY - slope * sumX) / n : 0;

  // Residual standard deviation for honest uncertainty band
  const residuals = fitWindow.map((p, idx) => p.price - (intercept + slope * idx));
  const stdErr = Math.sqrt(
    residuals.reduce((s, r) => s + r * r, 0) / Math.max(1, n - 2)
  );

  const series: ForecastPoint[] = withMa.map((p, idx) => {
    const isLastActual = idx === withMa.length - 1;
    return {
      date: p.date,
      actualPrice: p.price,
      movingAverage: p.ma,
      ...(isLastActual
        ? {
            projectedPrice: p.price,
            upperBand: p.price,
            lowerBand: p.price,
          }
        : {}),
    };
  });

  const lastDate = new Date(recent[recent.length - 1].date);
  const baseValue = recent[recent.length - 1].price;

  for (let day = 1; day <= horizonDays; day++) {
    const nextDate = new Date(lastDate);
    nextDate.setDate(lastDate.getDate() + day);
    const isoDate = nextDate.toISOString().slice(0, 10);

    const projected = Math.max(1, baseValue + slope * day);
    const band = stdErr * Math.sqrt(1 + day / Math.max(7, n));

    series.push({
      date: isoDate,
      projectedPrice: Number(projected.toFixed(2)),
      upperBand: Number((projected + band).toFixed(2)),
      lowerBand: Number(Math.max(1, projected - band).toFixed(2)),
    });
  }

  return series;
}

export function rankMarketRecommendations(
  summaries: MarketSummaryItem[],
  historiesByMarket: Record<string, PriceHistoryPoint[]>
): MarketRecommendation[] {
  if (summaries.length === 0) return [];

  const maxAvgPrice = Math.max(...summaries.map((m) => m.average_price), 1);
  const maxAvgArrival = Math.max(...summaries.map((m) => m.average_arrival), 1);

  return summaries
    .map((item) => {
      const history = historiesByMarket[item.market] || [];
      const latestPrice =
        history.length > 0 ? history[history.length - 1].price : item.average_price;
      const spreadPct =
        item.average_price > 0
          ? ((item.highest_price - item.lowest_price) / item.average_price) * 100
          : 0;
      const metrics = computePriceMetrics(history);

      // Composite score: 55% price realization, 25% arrival liquidity, 20% stability
      const priceScore = (item.average_price / maxAvgPrice) * 55;
      const liquidityScore = (item.average_arrival / maxAvgArrival) * 25;
      const stabilityScore = Math.max(0, 20 - metrics.volatilityPct * 1.2);
      const score = Math.round(priceScore + liquidityScore + stabilityScore);

      let actionLabel: MarketRecommendation['actionLabel'] = 'Balanced Liquidity';
      if (item.average_price === maxAvgPrice) {
        actionLabel = 'Best Price Advantage';
      } else if (metrics.volatilityPct > 10) {
        actionLabel = 'Monitor Arrivals';
      }

      const reason =
        item.average_price === maxAvgPrice
          ? `Highest historical modal average (${formatINR(item.average_price, 2)}/q) with ${formatNumber(item.average_arrival, 1)} q/day average arrivals.`
          : `Steady mandi demand averaging ${formatNumber(item.average_arrival, 1)} q/day with ${spreadPct.toFixed(1)}% seasonal price spread.`;

      return {
        market: item.market,
        score,
        averagePrice: item.average_price,
        latestPrice,
        priceSpreadPct: Number(spreadPct.toFixed(1)),
        averageArrival: item.average_arrival,
        volatilityPct: Number(metrics.volatilityPct.toFixed(1)),
        actionLabel,
        reason,
      };
    })
    .sort((a, b) => b.score - a.score);
}
