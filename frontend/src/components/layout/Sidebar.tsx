import React from 'react';
import {
  BarChart3,
  LayoutGrid,
  Scale,
  Sprout,
  TrendingUp,
  User,
} from 'lucide-react';
import type { AppRoute } from '../../types/agri';
import type { LanguageCode, TranslationDict } from '../../i18n/translations';
import { BrandMark } from '../ui/BrandMark';

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  backendHealthy: boolean;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  t: TranslationDict;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  onNavigate,
  backendHealthy,
  t,
}) => {
  const navItems: Array<{ id: AppRoute; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.navHome, icon: <LayoutGrid className="h-4 w-4" /> },
    { id: 'prediction', label: t.navPrediction, icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'markets', label: t.navMarkets, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'intelligence', label: t.navIntelligence, icon: <Scale className="h-4 w-4" /> },
    { id: 'tools', label: t.navTools, icon: <User className="h-4 w-4" /> },
  ];

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-[#DDF1E2] bg-white lg:flex">
      {/* Logo Header */}
      <div className="px-5 py-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left"
        >
          <BrandMark size={34} />
          <span className="font-display text-lg font-bold tracking-tight text-[#123C2C]">
            AgriPulse <span className="text-[#23865B]">AI</span>
          </span>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-3.5 py-2">
        {navItems.map((item) => {
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[#185C43] text-white shadow-sm'
                  : 'text-[#20352A]/80 hover:bg-[#F2F8F2] hover:text-[#123C2C]'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-[#8BAF91]'}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom HackIgnite / Status Card */}
      <div className="p-4">
        <div className="rounded-2xl border border-[#DDF1E2] bg-[#F2F8F2] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#23865B]">
              HACKIGNITE 1.0
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                backendHealthy ? 'bg-[#48A66A]' : 'bg-[#8BAF91]'
              }`}
              title={backendHealthy ? 'FastAPI Connected' : 'Backend Offline'}
            />
          </div>
          <div className="mt-2 flex items-start gap-2">
            <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-[#23865B]" />
            <p className="text-[11px] leading-relaxed text-[#20352A]/80">
              Predict the Market. Reduce the Loss. Maximize Farmer Revenue.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
