import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CloudOff,
  MapPin,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { marketService } from '../services/marketService';
import { forecastService } from '../services/forecastService';
import type {
  AppRoute,
  DatasetItem,
  DetailedMarketAnalysisResponse,
  ForecastResponse,
  MarketSummaryItem,
  PlatformOverviewResponse,
} from '../types/agri';
import { EmptyState, LoadingState } from '../components/ui/EmptyState';
import { formatINR, formatNumber } from '../utils/analytics';

interface HomePageProps {
  overview: PlatformOverviewResponse | null;
  datasets: DatasetItem[];
  activeDatasetId: number | null;
  selectedCommodity: string;
  selectedMarket: string;
  onSelectCommodity: (commodity: string) => void;
  onNavigate: (route: AppRoute) => void;
  loading: boolean;
}

const CROP_IMAGES: Record<string, string> = {
  tomato: '/images/tomato.jpg',
  onion: '/images/onion.jpg',
};

export const HomePage: React.FC<HomePageProps> = ({
  overview,
  datasets,
  activeDatasetId,
  selectedCommodity,
  selectedMarket,
  onSelectCommodity,
  onNavigate,
  loading,
}) => {
  const [analysis, setAnalysis] = useState<DetailedMarketAnalysisResponse | null>(null);
  const [summaries, setSummaries] = useState<MarketSummaryItem[]>([]);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [cropPrices, setCropPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!selectedCommodity || !selectedMarket) return;

    Promise.all([
      marketService
        .getDetailedAnalysis(selectedCommodity, selectedMarket, activeDatasetId)
        .catch(() => null),
      marketService
        .getSummary(selectedCommodity, activeDatasetId)
        .catch(() => null),
      forecastService
        .predictPrice(selectedCommodity, selectedMarket, 7, activeDatasetId)
        .catch(() => null),
    ]).then(([anRes, sumRes, fcRes]) => {
      setAnalysis(anRes);
      setSummaries(sumRes?.market_analysis || []);
      setForecast(fcRes);
    });
  }, [selectedCommodity, selectedMarket, activeDatasetId]);

  // Fetch latest/average price per commodity in the selected market for crop cards
  useEffect(() => {
    if (!overview || overview.commodities.length === 0 || !selectedMarket) return;
    Promise.all(
      overview.commodities.map(async (crop) => {
        try {
          const res = await marketService.getDetailedAnalysis(
            crop,
            selectedMarket,
            activeDatasetId
          );
          return [crop, res.latest_modal_price] as const;
        } catch {
          return [crop, 0] as const;
        }
      })
    ).then((entries) => {
      setCropPrices(Object.fromEntries(entries));
    });
  }, [overview, selectedMarket, activeDatasetId]);

  // Combine last 21 historical points + 7-day forecast for the reference Price Trend chart
  const combinedTrend = useMemo(() => {
    if (!analysis) return [];
    const recent = analysis.historical_trend.slice(-21);
    const todayDate = recent[recent.length - 1]?.date;

    const histPoints = recent.map((pt, idx) => ({
      date: pt.date,
      historical: pt.modal_price,
      forecast: idx === recent.length - 1 ? pt.modal_price : undefined,
    }));

    const futurePoints =
      forecast?.sufficient_data && forecast.forecast
        ? forecast.forecast.map((fp) => ({
            date: fp.date,
            historical: undefined,
            forecast: fp.predicted_price,
          }))
        : [];

    return {
      todayDate,
      points: [...histPoints, ...futurePoints],
    };
  }, [analysis, forecast]);

  // Market Insights & Alerts derived strictly from backend data
  const sortedSummaries = useMemo(
    () => [...summaries].sort((a, b) => b.average_price - a.average_price),
    [summaries]
  );
  const highestMarket = sortedSummaries[0];
  const lowestMarket = sortedSummaries[sortedSummaries.length - 1];
  const overallAvgPrice = useMemo(() => {
    if (summaries.length === 0) return 0;
    return summaries.reduce((s, m) => s + m.average_price, 0) / summaries.length;
  }, [summaries]);

  const priceTrendDirection = useMemo(() => {
    if (!analysis || analysis.historical_trend.length < 7) return 'Stable';
    const len = analysis.historical_trend.length;
    const latest = analysis.historical_trend[len - 1].modal_price;
    const weekAgo = analysis.historical_trend[len - 7].modal_price;
    const diffPct = ((latest - weekAgo) / weekAgo) * 100;
    if (diffPct > 2) return `Rising (+${diffPct.toFixed(1)}% vs 7d ago)`;
    if (diffPct < -2) return `Softening (${diffPct.toFixed(1)}% vs 7d ago)`;
    return `Stable (${diffPct >= 0 ? '+' : ''}${diffPct.toFixed(1)}% vs 7d ago)`;
  }, [analysis]);

  const alerts = useMemo(() => {
    const list: Array<{ title: string; detail: string; type: 'surplus' | 'shortage' | 'risk' }> = [];
    if (analysis) {
      const recent = analysis.historical_trend.slice(-7);
      const recentAvgArrival =
        recent.reduce((s, r) => s + r.arrival_quantity, 0) / Math.max(1, recent.length);
      if (recentAvgArrival > analysis.average_arrival_quantity * 1.15) {
        list.push({
          type: 'surplus',
          title: `Potential Surplus Arrivals in ${selectedMarket}`,
          detail: `7-day avg arrivals (${formatNumber(recentAvgArrival, 1)} q) are above seasonal mean (${formatNumber(analysis.average_arrival_quantity, 1)} q).`,
        });
      } else if (recentAvgArrival < analysis.average_arrival_quantity * 0.85) {
        list.push({
          type: 'shortage',
          title: `Tighter Supply in ${selectedMarket}`,
          detail: `7-day avg arrivals (${formatNumber(recentAvgArrival, 1)} q) are below seasonal mean (${formatNumber(analysis.average_arrival_quantity, 1)} q).`,
        });
      }
      if (analysis.price_std_dev / Math.max(1, analysis.average_modal_price) > 0.1) {
        list.push({
          type: 'risk',
          title: 'Price Volatility Notice',
          detail: `${selectedCommodity} shows ±${formatINR(analysis.price_std_dev, 0)} std dev in ${selectedMarket}. Compare mandis before dispatch.`,
        });
      }
    }
    return list;
  }, [analysis, selectedCommodity, selectedMarket]);

  if (loading && !overview) {
    return <LoadingState message="Loading AgriPulse AI dashboard..." />;
  }

  if (!overview || overview.total_records === 0) {
    return (
      <EmptyState
        title="No Dataset Loaded"
        description="Upload a mandi CSV file in Profile & Tools to populate your agricultural dashboard."
      />
    );
  }

  const activeDataset = datasets.find((d) => d.id === activeDatasetId) ?? datasets[0];

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* A. Welcome Section */}
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8BAF91]/40 bg-white px-3 py-1 text-[11px] font-semibold text-[#185C43] shadow-2xs">
          DEMO DATA – Not Live Government Market Data
          {activeDataset ? ` · ${activeDataset.filename} (${formatNumber(overview.total_records)} records)` : ''}
        </span>
        <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#123C2C]">
          Good morning, Farmer
        </h2>
        <p className="mt-1 text-sm text-[#20352A]/75">
          Your agricultural market at a glance.
        </p>
      </div>

      {/* B & C. Market Overview Hero Card + Crop Photo Cards */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* C. Market Overview Card (Soft Mint-Sage Aesthetic, Zero Fake Weather) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col justify-between rounded-3xl border border-[#8BAF91]/35 bg-gradient-to-br from-[#FFFFFF] via-[#F2F8F2] to-[#DDF1E2] p-6 shadow-sm lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#123C2C] shadow-2xs">
              <MapPin className="h-3.5 w-3.5 text-[#23865B]" />
              {selectedMarket || 'Select Market'}
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#185C43]">
              <CloudOff className="h-3 w-3 text-[#8BAF91]" />
              Weather API: Not Connected
            </span>
          </div>

          <div className="my-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#185C43]/80">
              Latest Imported Modal Price ({selectedCommodity})
            </p>
            <p className="mt-1 font-display text-4xl font-extrabold tracking-tight text-[#123C2C] tabular-nums">
              {analysis ? formatINR(analysis.latest_modal_price, 2) : '—'}
              <span className="ml-1.5 text-base font-semibold text-[#185C43]">/ q</span>
            </p>
            <p className="mt-1 text-xs text-[#20352A]/75">
              Latest observation: {analysis?.latest_date ?? '—'} ·{' '}
              {analysis ? `${analysis.record_count} sessions` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/90 px-4 py-3 text-xs font-semibold text-[#123C2C] shadow-2xs">
            <span>
              Avg Arrival:{' '}
              <strong className="text-[#185C43] tabular-nums">
                {analysis ? `${formatNumber(analysis.average_arrival_quantity, 1)} q/day` : '—'}
              </strong>
            </span>
            <span>
              Mean Price:{' '}
              <strong className="text-[#185C43] tabular-nums">
                {analysis ? formatINR(analysis.average_modal_price, 0) : '—'}
              </strong>
            </span>
          </div>
        </motion.div>

        {/* B. Your Crops Photo Cards */}
        <div className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#123C2C]">
              Your crops
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#23865B]">
              <MapPin className="h-3.5 w-3.5" />
              {selectedMarket}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {overview.commodities.slice(0, 4).map((crop) => {
              const isSelected = crop === selectedCommodity;
              const imgSrc = CROP_IMAGES[crop.toLowerCase()];
              const price = cropPrices[crop] ?? 0;

              return (
                <div
                  key={crop}
                  onClick={() => onSelectCommodity(crop)}
                  className={`group relative cursor-pointer overflow-hidden rounded-3xl bg-white p-3.5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    isSelected
                      ? 'ring-2 ring-[#23865B]'
                      : 'border border-[#DDF1E2]'
                  }`}
                >
                  <div className="relative h-36 w-full overflow-hidden rounded-2xl bg-[#DDF1E2]">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={crop}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[#185C43]">
                        {crop}
                      </div>
                    )}
                    {isSelected && (
                      <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#185C43] shadow-sm">
                        <Check className="h-3 w-3 text-[#23865B]" />
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between px-1 pb-1">
                    <div>
                      <p className="font-display text-base font-bold text-[#123C2C]">
                        {crop}
                      </p>
                      <p className="text-xs font-medium text-[#20352A]/75 tabular-nums">
                        {price > 0 ? `${formatINR(price, 0)} / quintal` : 'Loading price...'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCommodity(crop);
                        onNavigate('markets');
                      }}
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                        isSelected
                          ? 'bg-[#185C43] text-white'
                          : 'bg-[#F2F8F2] text-[#185C43] hover:bg-[#DDF1E2]'
                      }`}
                      title={`Analyze ${crop}`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* D. Price Trend · ₹/q (Historical + Backend Forecast) */}
      <div className="rounded-3xl border border-[#DDF1E2] bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#123C2C]">
              Price trend · ₹/q
            </h3>
            <div className="mt-1.5 flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#185C43]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#185C43]" />
                Historical (Imported)
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#48A66A]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#48A66A]" />
                Forecast (Backend Model)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('prediction')}
            className="inline-flex items-center gap-1 rounded-full bg-[#F2F8F2] px-3.5 py-1.5 text-xs font-bold text-[#185C43] transition-colors hover:bg-[#DDF1E2]"
          >
            7 days <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {'points' in combinedTrend && combinedTrend.points.length > 0 ? (
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <ComposedChart
                data={combinedTrend.points}
                margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="homeHistFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#23865B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#DDF1E2" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#185C43' }}
                  tickLine={false}
                  axisLine={{ stroke: '#DDF1E2' }}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#185C43' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `₹${v}`}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  formatter={(val: unknown, name: unknown) => [
                    formatINR(Number(val), 2),
                    String(name),
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #8BAF91',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                {combinedTrend.todayDate && (
                  <ReferenceLine
                    x={combinedTrend.todayDate}
                    stroke="#8BAF91"
                    strokeDasharray="3 3"
                    label={{ value: 'Latest', position: 'top', fill: '#185C43', fontSize: 11 }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="historical"
                  name="Historical Price"
                  stroke="#185C43"
                  strokeWidth={2.5}
                  fill="url(#homeHistFill)"
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  name="Forecast Price"
                  stroke="#48A66A"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 3, fill: '#48A66A' }}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            title="Trend Unavailable"
            description="Historical price trend will appear once records load."
          />
        )}
      </div>

      {/* E. Market Insights & F. Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#DDF1E2] bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="font-display text-base font-bold text-[#123C2C]">
            Market insights — {selectedCommodity}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                Highest-Price Market
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-base font-bold text-[#123C2C]">
                <TrendingUp className="h-4 w-4 text-[#23865B]" />
                {highestMarket
                  ? `${highestMarket.market} (${formatINR(highestMarket.average_price, 0)}/q)`
                  : '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                Lowest-Price Market
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-base font-bold text-[#123C2C]">
                <TrendingDown className="h-4 w-4 text-[#8BAF91]" />
                {lowestMarket
                  ? `${lowestMarket.market} (${formatINR(lowestMarket.average_price, 0)}/q)`
                  : '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                Cross-Mandi Average
              </p>
              <p className="mt-1 text-base font-bold text-[#123C2C] tabular-nums">
                {overallAvgPrice > 0 ? `${formatINR(overallAvgPrice, 2)} / q` : '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                7-Day Price Trend
              </p>
              <p className="mt-1 text-sm font-bold text-[#185C43]">
                {priceTrendDirection}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#DDF1E2] bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#123C2C]">
              Market Alerts
            </h3>
            <span className="rounded-full bg-[#DDF1E2] px-2.5 py-0.5 text-xs font-bold text-[#185C43]">
              {alerts.length}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {alerts.length === 0 ? (
              <div className="rounded-2xl bg-[#F2F8F2] p-4 text-xs text-[#185C43]">
                Arrivals and prices in <strong>{selectedMarket}</strong> are within
                normal seasonal range.
              </div>
            ) : (
              alerts.map((al, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-[#DDF1E2] bg-[#F2F8F2] p-3.5"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#185C43]" />
                  <div>
                    <p className="text-xs font-bold text-[#123C2C]">{al.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#20352A]/80">
                      {al.detail}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
