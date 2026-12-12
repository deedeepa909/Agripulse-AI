import React, { useEffect, useState } from 'react';
import { BarChart3, IndianRupee, PackageCheck, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { marketService } from '../services/marketService';
import { ApiError } from '../services/api';
import type {
  DetailedMarketAnalysisResponse,
  MarketSummaryItem,
  PlatformOverviewResponse,
} from '../types/agri';
import { KpiCard } from '../components/ui/KpiCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { PriceTrendChart } from '../components/charts/PriceTrendChart';
import { MarketComparisonChart } from '../components/charts/MarketComparisonChart';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/EmptyState';
import { formatINR, formatNumber } from '../utils/analytics';

interface MarketsPageProps {
  commodity: string;
  market: string;
  activeDatasetId: number | null;
  overview: PlatformOverviewResponse | null;
  onSelectMarket: (m: string) => void;
}

export const MarketsPage: React.FC<MarketsPageProps> = ({
  commodity,
  market,
  activeDatasetId,
  overview,
  onSelectMarket,
}) => {
  const [analysis, setAnalysis] = useState<DetailedMarketAnalysisResponse | null>(null);
  const [summaries, setSummaries] = useState<MarketSummaryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMarketData = async () => {
    if (!commodity || !market) return;
    setLoading(true);
    setError(null);
    try {
      const [det, sum] = await Promise.all([
        marketService.getDetailedAnalysis(commodity, market, activeDatasetId),
        marketService.getSummary(commodity, activeDatasetId),
      ]);
      setAnalysis(det);
      setSummaries(sum.market_analysis);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : 'Failed to load market analysis from backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMarketData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commodity, market, activeDatasetId]);

  if (!commodity || !market) {
    return (
      <EmptyState
        title="No Commodity or Market Selected"
        description="Upload a CSV or select a commodity and mandi from the top bar."
      />
    );
  }

  if (loading && !analysis) {
    return <LoadingState message={`Running Pandas/NumPy analysis for ${commodity} (${market})...`} />;
  }

  if (error) {
    return <ErrorState title="Market Analysis Failed" description={error} onRetry={loadMarketData} />;
  }

  if (!analysis) return null;

  const trendChartData = analysis.historical_trend.map((p) => ({
    date: p.date,
    price: p.modal_price,
    ma: p.ma_7,
  }));

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Integrity Badge Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#8BAF91]/35 bg-white px-5 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label="Backend Pandas/NumPy Analysis" variant="forest" />
          <StatusBadge label={`Latest Date: ${analysis.latest_date}`} variant="mint" />
        </div>
        <span className="text-xs font-semibold text-[#185C43]">
          {analysis.record_count} observations analyzed for {commodity} in {market}
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Latest Modal Price"
          value={formatINR(analysis.latest_modal_price, 2)}
          delta={`Avg: ${formatINR(analysis.average_modal_price, 2)}`}
          deltaPositive
          subtitle={`${market} mandi`}
          icon={<IndianRupee className="h-5 w-5" />}
        />
        <KpiCard
          title="Min – Max Modal Price"
          value={`${formatINR(analysis.min_modal_price, 0)} – ${formatINR(analysis.max_modal_price, 0)}`}
          subtitle={`Std Dev: ${formatINR(analysis.price_std_dev, 2)}`}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <KpiCard
          title="Avg Arrival Quantity"
          value={`${formatNumber(analysis.average_arrival_quantity, 1)} q`}
          subtitle="Per trading session"
          icon={<PackageCheck className="h-5 w-5" />}
        />
        <KpiCard
          title="Total Arrival Quantity"
          value={`${formatNumber(analysis.total_arrival_quantity, 0)} q`}
          subtitle={`${analysis.record_count} sessions`}
          icon={<BarChart3 className="h-5 w-5" />}
        />
      </div>

      {/* Chart 1: Historical Price Trend + Chart 2: Market-wise Average Price Comparison */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="font-display text-base font-bold text-[#123C2C]">
            1. Historical Modal Price Trend — {commodity} ({market})
          </h2>
          <p className="mb-4 text-xs text-[#185C43]/80">
            Modal price and 7-day rolling mean from backend
          </p>
          <PriceTrendChart data={trendChartData} height={300} showMovingAverage />
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="font-display text-base font-bold text-[#123C2C]">
            2. Market-wise Average Price ({commodity})
          </h2>
          <p className="mb-4 text-xs text-[#185C43]/80">
            Lowest, average, and highest modal prices across mandis
          </p>
          <MarketComparisonChart data={summaries} height={300} />
        </div>
      </div>

      {/* Chart 3: Market-wise Arrival Quantity Comparison + Chart 4: Commodity Comparison */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm lg:col-span-6">
          <h2 className="font-display text-base font-bold text-[#123C2C]">
            3. Market-wise Arrival Quantity Comparison ({commodity})
          </h2>
          <p className="mb-4 text-xs text-[#185C43]/80">
            Average daily arrivals (quintals) per mandi
          </p>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={summaries} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
                <XAxis dataKey="market" tick={{ fontSize: 12, fill: '#123C2C', fontWeight: 600 }} />
                <YAxis tick={{ fontSize: 11, fill: '#185C43' }} tickFormatter={(v: number) => `${v}q`} />
                <Tooltip
                  formatter={(val: unknown) => [`${formatNumber(Number(val), 1)} q`, 'Avg Arrival']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #8BAF91',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="average_arrival"
                  name="Avg Arrival (q)"
                  fill="#48A66A"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm lg:col-span-6">
          <h2 className="font-display text-base font-bold text-[#123C2C]">
            4. Commodity Comparison (All Imported Crops)
          </h2>
          <p className="mb-4 text-xs text-[#185C43]/80">
            Average modal price and average arrivals across commodities
          </p>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart
                data={overview?.commodity_comparison || []}
                margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
                <XAxis dataKey="commodity" tick={{ fontSize: 12, fill: '#123C2C', fontWeight: 600 }} />
                <YAxis tick={{ fontSize: 11, fill: '#185C43' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #8BAF91',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="average_price" name="Avg Price (₹/q)" fill="#185C43" radius={[6, 6, 0, 0]} />
                <Bar dataKey="average_arrival" name="Avg Arrival (q)" fill="#8BAF91" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Regional Mandi Table */}
      <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm">
        <h3 className="mb-3 font-display text-base font-bold text-[#123C2C]">
          Mandi Summary Table — {commodity} (Click a row to focus)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#DDF1E2]">
          <table className="min-w-full divide-y divide-[#DDF1E2] text-left text-xs">
            <thead className="bg-[#F2F8F2] font-bold uppercase tracking-wider text-[#185C43]">
              <tr>
                <th className="px-4 py-3">Mandi</th>
                <th className="px-4 py-3 text-right">Records</th>
                <th className="px-4 py-3 text-right">Avg Price</th>
                <th className="px-4 py-3 text-right">Min – Max</th>
                <th className="px-4 py-3 text-right">Avg Arrival</th>
                <th className="px-4 py-3 text-right">Total Arrival</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDF1E2]/70 bg-white">
              {summaries.map((item) => (
                <tr
                  key={item.market}
                  onClick={() => onSelectMarket(item.market)}
                  className={`cursor-pointer transition-colors hover:bg-[#DDF1E2]/45 ${
                    item.market === market ? 'bg-[#F2F8F2] font-semibold' : ''
                  }`}
                >
                  <td className="px-4 py-3 font-bold text-[#123C2C]">{item.market}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                    {item.records}
                  </td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums text-[#123C2C]">
                    {formatINR(item.average_price, 2)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                    {formatINR(item.lowest_price, 0)} – {formatINR(item.highest_price, 0)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                    {formatNumber(item.average_arrival, 1)} q
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                    {formatNumber(item.total_arrival ?? 0, 0)} q
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
