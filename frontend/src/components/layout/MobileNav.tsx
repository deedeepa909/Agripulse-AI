import React from 'react';
import { BarChart3, BrainCircuit, Home, TrendingUp, Wrench } from 'lucide-react';
import type { AppRoute } from '../../types/agri';
import type { TranslationDict } from '../../i18n/translations';

interface MobileNavProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  t: TranslationDict;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeRoute,
  onNavigate,
  t,
}) => {
  const items: Array<{ id: AppRoute; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.navHome, icon: <Home className="h-4 w-4" /> },
    { id: 'prediction', label: t.navPrediction, icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'markets', label: t.navMarkets, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'intelligence', label: t.navIntelligence, icon: <BrainCircuit className="h-4 w-4" /> },
    { id: 'tools', label: t.navTools, icon: <Wrench className="h-4 w-4" /> },
  ];

  return (
    <nav
      aria-label="Floating mobile navigation"
      className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 items-center justify-between rounded-2xl border border-[#8BAF91]/40 bg-[#123C2C]/95 p-1.5 shadow-xl backdrop-blur-md lg:hidden"
    >
      {items.map((item) => {
        const active = activeRoute === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition-all ${
              active
                ? 'bg-[#23865B] text-white shadow-sm'
                : 'text-[#DDF1E2]/80 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
