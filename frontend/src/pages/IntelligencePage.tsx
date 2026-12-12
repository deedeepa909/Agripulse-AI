import React, { useEffect, useState } from 'react';
import { Award, BrainCircuit, Compass, Play, Scale, Sliders } from 'lucide-react';
import { marketService } from '../services/marketService';
import { simulationService } from '../services/simulationService';
import { recommendationService } from '../services/recommendationService';
import { ApiError } from '../services/api';
import type {
  BestMarketResponse,
  MarketSummaryItem,
  SupplyDemandResponse,
  WhatIfResponse,
} from '../types/agri';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { formatINR, formatNumber } from '../utils/analytics';

interface IntelligencePageProps {
  commodity: string;
  market: string;
  activeDatasetId: number | null;
}

export const IntelligencePage: React.FC<IntelligencePageProps> = ({
  commodity,
  market,
  activeDatasetId,
}) => {
  const [summaries, setSummaries] = useState<MarketSummaryItem[]>([]);

  // Supply-Demand & What-If inputs (clearly labelled user assumptions, anchored to avg arrival)
  const [expectedArrivals, setExpectedArrivals] = useState(120);
  const [estimatedDemand, setEstimatedDemand] = useState(110);
  const [openingStock, setOpeningStock] = useState(25);
  const [targetClosingStock, setTargetClosingStock] = useState(20);

  const [sdResult, setSdResult] = useState<SupplyDemandResponse | null>(null);
  const [whatIfResult, setWhatIfResult] = useState<WhatIfResponse | null>(null);
  const [sdLoading, setSdLoading] = useState(false);
  const [sdError, setSdError] = useState<string | null>(null);

  // Best Market Recommendation inputs (distances & transport rate are user-provided assumptions)
  const [quantityQuintals, setQuantityQuintals] = useState(50);
  const [originMarket, setOriginMarket] = useState(market || 'Farm Gate');
  const [distancesByMarket, setDistancesByMarket] = useState<Record<string, number>>({});
  const [costPerTonneKm, setCostPerTonneKm] = useState(15);

  const [recResult, setRecResult] = useState<BestMarketResponse | null>(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  useEffect(() => {
    if (!commodity) return;
    marketService
      .getSummary(commodity, activeDatasetId)
      .then((res) => {
        setSummaries(res.market_analysis);
        const focused =
          res.market_analysis.find((m) => m.market === market) ??
          res.market_analysis[0];
        if (focused) {
          setExpectedArrivals(Math.round(focused.average_arrival));
        }
        setDistancesByMarket((prev) => {
          const next = { ...prev };
          res.market_analysis.forEach((m, idx) => {
            if (next[m.market] === undefined) {
              next[m.market] = (idx + 1) * 40; // User-editable initial assumption
            }
          });
          return next;
        });
      })
      .catch(() => {
        setSummaries([]);
      });
  }, [commodity, market, activeDatasetId]);

  const handleRunSupplyDemandAndWhatIf = async () => {
    if (!commodity || !market) return;
    setSdLoading(true);
    setSdError(null);
    try {
      const [sd, wif] = await Promise.all([
        simulationService.analyzeSupplyDemand({
          commodity,
          market,
          expected_arrivals: expectedArrivals,
          estimated_demand: estimatedDemand,
          opening_stock: openingStock,
          target_closing_stock: targetClosingStock,
          is_user_assumption: true,
        }),
        simulationService.runWhatIf({
          commodity,
          market,
          original_arrivals: expectedArrivals,
          original_demand: estimatedDemand,
          opening_stock: openingStock,
          target_closing_stock: targetClosingStock,
        }),
      ]);
      setSdResult(sd);
      setWhatIfResult(wif);
    } catch (err) {
      setSdError(
        err instanceof ApiError ? err.detail : 'Failed to run supply-demand analysis.'
      );
    } finally {
      setSdLoading(false);
    }
  };

  const handleRunRecommendation = async () => {
    if (!commodity || summaries.length === 0) return;
    setRecLoading(true);
    setRecError(null);
    try {
      const res = await recommendationService.getBestMarket({
        commodity,
        quantity_quintals: quantityQuintals,
        origin_market: originMarket || 'Origin',
        markets: summaries.map((m) => ({
          market: m.market,
          selling_price: m.average_price,
          distance_km: distancesByMarket[m.market] ?? 50,
          transport_cost_per_tonne_km: costPerTonneKm,
        })),
      });
      setRecResult(res);
    } catch (err) {
      setRecError(
        err instanceof ApiError
          ? err.detail
          : 'Failed to calculate market recommendation.'
      );
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    if (commodity && market) {
      void handleRunSupplyDemandAndWhatIf();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commodity, market]);

  useEffect(() => {
    if (commodity && summaries.length > 0) {
      void handleRunRecommendation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commodity, summaries]);

  if (!commodity || summaries.length === 0) {
    return (
      <EmptyState
        title="No Commodity Data Available"
        description="Upload or select a commodity dataset to run supply-demand, what-if, and market recommendation engines."
      />
    );
  }

  return (
    <div className="space-y-8 pb-20 lg:pb-6">
      {/* 1. Supply-Demand Mismatch + 2. What-If Simulation */}
      <section className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDF1E2] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label="Backend Supply-Demand & What-If Engine"
                variant="forest"
                icon={<BrainCircuit className="h-3.5 w-3.5 text-[#48A66A]" />}
              />
              <StatusBadge label="User-Provided Assumptions" variant="mint" />
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#123C2C]">
              Supply–Demand Mismatch & What-If Scenarios — {commodity} ({market})
            </h2>
            <p className="mt-1 text-xs text-[#185C43]/85">
              Expected arrivals are anchored to the mandi mean; demand and stock levels are
              user-provided assumptions sent to FastAPI.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleRunSupplyDemandAndWhatIf()}
            disabled={sdLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#185C43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123C2C] disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" />
            {sdLoading ? 'Calculating...' : 'Run Backend Analysis'}
          </button>
        </div>

        {/* Inputs */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Expected Arrivals (q)
            </span>
            <input
              type="number"
              min={0}
              value={expectedArrivals}
              onChange={(e) => setExpectedArrivals(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Estimated Demand (q) *
            </span>
            <input
              type="number"
              min={0}
              value={estimatedDemand}
              onChange={(e) => setEstimatedDemand(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Opening Stock (q) *
            </span>
            <input
              type="number"
              min={0}
              value={openingStock}
              onChange={(e) => setOpeningStock(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Target Closing Stock (q) *
            </span>
            <input
              type="number"
              min={0}
              value={targetClosingStock}
              onChange={(e) => setTargetClosingStock(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
        </div>

        {sdError && (
          <p className="mt-4 rounded-xl bg-[#123C2C]/10 px-4 py-2 text-xs font-semibold text-[#123C2C]">
            {sdError}
          </p>
        )}

        {/* Mismatch Result */}
        {sdResult && (
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#DDF1E2] bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                Available Supply
              </p>
              <p className="mt-1 text-xl font-bold text-[#123C2C] tabular-nums">
                {formatNumber(sdResult.available_supply, 1)} q
              </p>
            </div>
            <div className="rounded-xl border border-[#DDF1E2] bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                Net Requirement
              </p>
              <p className="mt-1 text-xl font-bold text-[#123C2C] tabular-nums">
                {formatNumber(sdResult.net_market_requirement, 1)} q
              </p>
            </div>
            <div className="rounded-xl border border-[#DDF1E2] bg-[#F2F8F2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]/75">
                Mismatch
              </p>
              <p className="mt-1 text-xl font-bold text-[#123C2C] tabular-nums">
                {sdResult.mismatch >= 0 ? '+' : ''}
                {formatNumber(sdResult.mismatch, 1)} q ({sdResult.mismatch_percentage}%)
              </p>
            </div>
            <div className="rounded-xl border border-[#23865B]/40 bg-[#DDF1E2] p-4">
              <p className="text-[11px] font-bold uppercase text-[#185C43]">
                Classification
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xl font-extrabold text-[#123C2C]">
                <Scale className="h-5 w-5 text-[#185C43]" />
                {sdResult.classification}
              </p>
            </div>
          </div>
        )}

        {/* What-If Scenarios A, B, C */}
        {whatIfResult && (
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#123C2C]">
                <Sliders className="h-4 w-4 text-[#23865B]" />
                What-If Stress Scenarios (Illustrative Simulations)
              </h3>
              <span className="text-[11px] text-[#185C43]/80">{whatIfResult.note}</span>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {whatIfResult.scenarios.map((sc) => (
                <div
                  key={sc.id}
                  className="rounded-xl border border-[#8BAF91]/35 bg-[#F2F8F2]/60 p-4"
                >
                  <p className="font-display text-sm font-bold text-[#123C2C]">{sc.name}</p>
                  <p className="mt-1 text-xs text-[#185C43]/85">{sc.description}</p>
                  <div className="mt-3 space-y-1.5 border-t border-[#DDF1E2] pt-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#185C43]">Arrivals:</span>
                      <span className="font-semibold text-[#123C2C] tabular-nums">
                        {sc.original_arrivals} → {sc.simulated_arrivals} q
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#185C43]">Demand:</span>
                      <span className="font-semibold text-[#123C2C] tabular-nums">
                        {sc.original_demand} → {sc.simulated_demand} q
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#185C43]">Mismatch:</span>
                      <span className="font-bold text-[#123C2C] tabular-nums">
                        {sc.original_mismatch} → {sc.simulated_mismatch} q (
                        {sc.simulated_mismatch_percentage}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[#185C43]">Status:</span>
                      <StatusBadge
                        label={`${sc.original_status} → ${sc.simulated_status}`}
                        variant="emerald"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. Best Market Recommendation Engine */}
      <section className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDF1E2] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label="Backend Best Market Recommendation"
                variant="forest"
                icon={<Compass className="h-3.5 w-3.5 text-[#48A66A]" />}
              />
              <StatusBadge label="Dataset Prices + User Distance Inputs" variant="mint" />
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#123C2C]">
              Net Revenue Market Ranking — {commodity}
            </h2>
            <p className="mt-1 text-xs text-[#185C43]/85">
              Selling prices are fetched from your imported dataset. Enter your harvest
              quantity, transport rate, and distances (km) to each mandi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleRunRecommendation()}
            disabled={recLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#185C43] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123C2C] disabled:opacity-60"
          >
            <Award className="h-3.5 w-3.5" />
            {recLoading ? 'Ranking...' : 'Calculate Best Market'}
          </button>
        </div>

        {/* Inputs */}
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Farmer Quantity (Quintals)
            </span>
            <input
              type="number"
              min={1}
              value={quantityQuintals}
              onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Origin Location
            </span>
            <input
              type="text"
              value={originMarket}
              onChange={(e) => setOriginMarket(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
          <label className="block rounded-xl border border-[#DDF1E2] bg-[#F2F8F2]/70 p-3">
            <span className="text-[11px] font-bold uppercase text-[#185C43]">
              Transport Cost (₹ / Tonne-km) *
            </span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={costPerTonneKm}
              onChange={(e) => setCostPerTonneKm(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#8BAF91]/50 bg-white px-3 py-1.5 text-sm font-bold text-[#123C2C] outline-none"
            />
          </label>
        </div>

        {/* Per-Mandi Distance Inputs */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {summaries.map((m) => (
            <label
              key={m.market}
              className="flex items-center justify-between rounded-xl border border-[#DDF1E2] bg-white px-3.5 py-2.5 text-xs"
            >
              <div>
                <p className="font-bold text-[#123C2C]">{m.market} Distance (km) *</p>
                <p className="text-[11px] text-[#185C43]">
                  Price: {formatINR(m.average_price, 2)}/q
                </p>
              </div>
              <input
                type="number"
                min={0}
                value={distancesByMarket[m.market] ?? 50}
                onChange={(e) =>
                  setDistancesByMarket((prev) => ({
                    ...prev,
                    [m.market]: Math.max(0, Number(e.target.value)),
                  }))
                }
                className="w-20 rounded-lg border border-[#8BAF91]/60 bg-[#F2F8F2] px-2 py-1 text-right font-bold text-[#123C2C] outline-none"
              />
            </label>
          ))}
        </div>

        {recError && (
          <p className="mt-4 rounded-xl bg-[#123C2C]/10 px-4 py-2 text-xs font-semibold text-[#123C2C]">
            {recError}
          </p>
        )}

        {recResult && (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl bg-[#123C2C] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[#48A66A]">
                Recommended Market: {recResult.recommended_market}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#DDF1E2]">
                {recResult.explanation}
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#DDF1E2]">
              <table className="min-w-full divide-y divide-[#DDF1E2] text-left text-xs">
                <thead className="bg-[#F2F8F2] font-bold uppercase tracking-wider text-[#185C43]">
                  <tr>
                    <th className="px-4 py-3">Rank & Mandi</th>
                    <th className="px-4 py-3 text-right">Selling Price</th>
                    <th className="px-4 py-3 text-right">Distance</th>
                    <th className="px-4 py-3 text-right">Gross Revenue</th>
                    <th className="px-4 py-3 text-right">Transport Cost</th>
                    <th className="px-4 py-3 text-right">Net Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDF1E2]/70 bg-white">
                  {recResult.ranked_markets.map((row, idx) => (
                    <tr key={row.market} className={idx === 0 ? 'bg-[#DDF1E2]/40' : ''}>
                      <td className="px-4 py-3 font-bold text-[#123C2C]">
                        #{idx + 1} {row.market}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                        {formatINR(row.selling_price, 2)}/q
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                        {row.distance_km} km
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#123C2C]">
                        {formatINR(row.gross_revenue, 2)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#185C43]">
                        −{formatINR(row.transport_cost, 2)}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold tabular-nums text-[#123C2C]">
                        {formatINR(row.net_revenue, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
