import React, { useMemo, useState } from 'react';
import {
  Bell,
  LayoutPanelLeft,
  MapPin,
  Search,
  Sprout,
} from 'lucide-react';
import type { AppRoute } from '../../types/agri';
import { BrandMark } from '../ui/BrandMark';

interface TopBarProps {
  title: string;
  commodities: string[];
  selectedCommodity: string;
  onSelectCommodity: (commodity: string) => void;
  markets: string[];
  selectedMarket: string;
  onSelectMarket: (market: string) => void;
  onNavigate: (route: AppRoute) => void;
  alerts: Array<{ title: string; detail: string }>;
  backendHealthy: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  commodities,
  selectedCommodity,
  onSelectCommodity,
  markets,
  selectedMarket,
  onSelectMarket,
  onNavigate,
  alerts,
  backendHealthy,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const cropHits = commodities
      .filter((c) => c.toLowerCase().includes(q))
      .map((c) => ({ type: 'Crop' as const, value: c }));
    const marketHits = markets
      .filter((m) => m.toLowerCase().includes(q))
      .map((m) => ({ type: 'Market' as const, value: m }));
    return [...cropHits, ...marketHits];
  }, [searchQuery, commodities, markets]);

  return (
    <header className="sticky top-0 z-30 border-b border-[#DDF1E2] bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Title */}
        <div className="flex items-center gap-2.5">
          <div className="lg:hidden">
            <BrandMark size={30} />
          </div>
          <LayoutPanelLeft className="hidden h-4 w-4 text-[#8BAF91] lg:block" />
          <h1 className="font-display text-base font-bold text-[#123C2C] sm:text-lg">
            {title}
          </h1>
        </div>

        {/* Right: Search + Crop + Market + Bell + Profile */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8BAF91]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              placeholder="Search markets, crops..."
              className="w-56 rounded-full border border-[#DDF1E2] bg-[#F2F8F2] py-1.5 pl-8 pr-3 text-xs font-medium text-[#20352A] placeholder:text-[#8BAF91] outline-none focus:border-[#48A66A]"
            />
            {searchFocused && searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 overflow-hidden rounded-xl border border-[#DDF1E2] bg-white shadow-lg">
                {searchResults.map((hit) => (
                  <button
                    key={`${hit.type}-${hit.value}`}
                    type="button"
                    onMouseDown={() => {
                      if (hit.type === 'Crop') {
                        onSelectCommodity(hit.value);
                      } else {
                        onSelectMarket(hit.value);
                      }
                      setSearchQuery('');
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-[#F2F8F2]"
                  >
                    <span className="font-semibold text-[#123C2C]">{hit.value}</span>
                    <span className="rounded-full bg-[#DDF1E2] px-2 py-0.5 text-[10px] font-bold text-[#185C43]">
                      {hit.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Crop Selector */}
          {commodities.length > 0 && (
            <label className="flex items-center gap-1.5 rounded-full border border-[#DDF1E2] bg-[#F2F8F2] px-3 py-1.5 text-xs font-semibold text-[#123C2C]">
              <Sprout className="h-3.5 w-3.5 text-[#23865B]" />
              <select
                value={selectedCommodity}
                onChange={(e) => onSelectCommodity(e.target.value)}
                className="bg-transparent font-semibold text-[#123C2C] outline-none"
                aria-label="Select Crop"
              >
                {commodities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Market Selector */}
          {markets.length > 0 && (
            <label className="flex items-center gap-1.5 rounded-full border border-[#DDF1E2] bg-[#F2F8F2] px-3 py-1.5 text-xs font-semibold text-[#123C2C]">
              <MapPin className="h-3.5 w-3.5 text-[#23865B]" />
              <select
                value={selectedMarket}
                onChange={(e) => onSelectMarket(e.target.value)}
                className="bg-transparent font-semibold text-[#123C2C] outline-none"
                aria-label="Select Market"
              >
                {markets.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAlerts((prev) => !prev)}
              className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#DDF1E2] bg-white text-[#185C43] transition-colors hover:bg-[#F2F8F2]"
              aria-label="Market Alerts"
            >
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#48A66A]" />
              )}
            </button>

            {showAlerts && (
              <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl border border-[#DDF1E2] bg-white p-3 shadow-xl">
                <p className="mb-2 text-xs font-bold text-[#123C2C]">
                  Market Alerts ({alerts.length})
                </p>
                {alerts.length === 0 ? (
                  <p className="text-xs text-[#185C43]/80">
                    No active alerts for current selection.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {alerts.map((al, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-[#F2F8F2] p-2.5 text-xs"
                      >
                        <p className="font-bold text-[#123C2C]">{al.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#185C43]/85">
                          {al.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Initials */}
          <button
            type="button"
            onClick={() => onNavigate('tools')}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DDF1E2] text-xs font-bold text-[#123C2C] transition-colors hover:bg-[#8BAF91]/50"
            title={backendHealthy ? 'Profile & Tools (API Connected)' : 'Profile & Tools'}
          >
            FM
          </button>
        </div>
      </div>
    </header>
  );
};
