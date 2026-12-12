import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, TrendingUp } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { forecastService } from '../services/forecastService';
import { ApiError } from '../services/api';
import type { ForecastResponse } from '../types/agri';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/EmptyState';
import { formatINR } from '../utils/analytics';

interface PredictionPageProps {
  commodity: string;
  market: string;
  activeDatasetId: number | null;
}

export const PredictionPage: React.FC<PredictionPageProps> = ({
  commodity,
  market,
  activeDatasetId,
}) => {
  const [horizon, setHorizon] = useState<3 | 5 | 7>(7);
  const [data, setData] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchForecast = async () => {
    if (!commodity || !market) return;
    setLoading(true);
    setError(null);
    try {
      const res = await forecastService.predictPrice(
        commodity,
        market,
        horizon,
        activeDatasetId
      );
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.detail
          : 'Failed to fetch price forecast from backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchForecast();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commodity, market, horizon, activeDatasetId]);

  if (!commodity || !market) {
    return (
      <EmptyState
        title="Select Commodity and Market"
        description="Choose a commodity and mandi from the top bar to run chronological forecasting."
      />
    );
  }

  if (loading && !data) {
    return <LoadingState message={`Training & evaluating forecast for ${commodity} (${market})...`} />;
  }

  if (error) {
    return <ErrorState title="Forecast Request Failed" description={error} onRetry={fetchForecast} />;
  }

  if (!data) return null;

  if (!data.sufficient_data) {
    return (
      <div className="rounded-2xl border border-[#8BAF91]/40 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 text-[#185C43]" />
          <div>
            <h2 className="font-display text-base font-bold text-[#123C2C]">
              Insufficient Historical Data for Forecasting
            </h2>
            <p className="mt-1 text-sm text-[#185C43]/90">{data.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Header & Horizon Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              label="Model-Generated Forecast"
              variant="forest"
              icon={<TrendingUp className="h-3.5 w-3.5 text-[#48A66A]" />}
            />
            <StatusBadge label={data.model_name || 'Time-Series Model'} variant="mint" />
          </div>
          <h2 className="mt-2 font-display text-lg font-bold text-[#123C2C]">
            {commodity} ({market}) — {horizon}-Day Backend Forecast
          </h2>
          <p className="text-xs text-[#185C43]/80">
            Chronological split: {data.train_size} training records · {data.test_size} holdout
            test records (no future leakage)
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#8BAF91]/40 bg-[#F2F8F2] p-1">
          {([3, 5, 7] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHorizon(h)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                horizon === h
                  ? 'bg-[#185C43] text-white'
                  : 'text-[#185C43] hover:bg-[#DDF1E2]'
              }`}
            >
              {h}-Day
            </button>
          ))}
        </div>
      </div>

      {/* MAE / RMSE Evaluation vs Naive Baseline */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#185C43]/75">Model MAE</p>
          <p className="mt-2 text-2xl font-bold text-[#123C2C] tabular-nums">
            {formatINR(data.model_metrics?.mae ?? 0, 2)}
          </p>
          <p className="mt-1 text-xs text-[#185C43]/80">Out-of-sample test error</p>
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#185C43]/75">Model RMSE</p>
          <p className="mt-2 text-2xl font-bold text-[#123C2C] tabular-nums">
            {formatINR(data.model_metrics?.rmse ?? 0, 2)}
          </p>
          <p className="mt-1 text-xs text-[#185C43]/80">Used for 95% uncertainty band</p>
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#185C43]/75">Naive Baseline MAE</p>
          <p className="mt-2 text-2xl font-bold text-[#185C43] tabular-nums">
            {formatINR(data.baseline_metrics?.mae ?? 0, 2)}
          </p>
          <p className="mt-1 text-xs text-[#185C43]/80">Previous-price baseline</p>
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#185C43]/75">Naive Baseline RMSE</p>
          <p className="mt-2 text-2xl font-bold text-[#185C43] tabular-nums">
            {formatINR(data.baseline_metrics?.rmse ?? 0, 2)}
          </p>
          <p className="mt-1 text-xs text-[#185C43]/80">Benchmark comparison</p>
        </div>
      </div>

      {/* Charts: Actual vs Predicted (Test Set) + Future Forecast */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#123C2C]">
                Actual vs. Predicted (Chronological Test Split)
              </h3>
              <p className="text-xs text-[#185C43]/80">
                Holdout evaluation comparing model against naive baseline
              </p>
            </div>
            <CheckCircle2 className="h-4 w-4 text-[#23865B]" />
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={data.evaluation_series || []} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#185C43' }} minTickGap={20} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#185C43' }}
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="actual_price"
                  name="Actual Price"
                  stroke="#123C2C"
                  strokeWidth={2.4}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="predicted_price"
                  name="Model Predicted"
                  stroke="#23865B"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="naive_baseline_price"
                  name="Naive Baseline"
                  stroke="#8BAF91"
                  strokeWidth={1.6}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#123C2C]">
                {horizon}-Day Forecast with Uncertainty Interval
              </h3>
              <p className="text-xs text-[#185C43]/80">
                Shaded band reflects ±1.96 × test RMSE × √step
              </p>
            </div>
            <Info className="h-4 w-4 text-[#23865B]" />
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <ComposedChart data={data.forecast || []} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#185C43' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#185C43' }}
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
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="upper_bound"
                  name="Upper 95% Bound"
                  stroke="none"
                  fill="#DDF1E2"
                  fillOpacity={0.85}
                />
                <Area
                  type="monotone"
                  dataKey="lower_bound"
                  name="Lower 95% Bound"
                  stroke="none"
                  fill="#FFFFFF"
                  fillOpacity={0.95}
                />
                <Line
                  type="monotone"
                  dataKey="predicted_price"
                  name="Forecast Price"
                  stroke="#185C43"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#123C2C' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Forecast Table */}
      <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm">
        <h3 className="mb-3 font-display text-base font-bold text-[#123C2C]">
          Predicted Daily Values ({horizon}-Day Horizon)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-[#DDF1E2]">
          <table className="min-w-full divide-y divide-[#DDF1E2] text-left text-xs">
            <thead className="bg-[#F2F8F2] font-bold uppercase tracking-wider text-[#185C43]">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Predicted Price</th>
                <th className="px-4 py-3 text-right">Lower Bound</th>
                <th className="px-4 py-3 text-right">Upper Bound</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDF1E2]/70 bg-white">
              {(data.forecast || []).map((pt) => (
                <tr key={pt.date}>
                  <td className="px-4 py-2.5 font-semibold text-[#123C2C] tabular-nums">
                    {pt.date}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-[#185C43] tabular-nums">
                    {formatINR(pt.predicted_price, 2)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#185C43] tabular-nums">
                    {formatINR(pt.lower_bound, 2)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#185C43] tabular-nums">
                    {formatINR(pt.upper_bound, 2)}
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
