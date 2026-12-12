import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ApiError, getHealth } from './services/api';
import { datasetService } from './services/datasetService';
import { marketService } from './services/marketService';
import type {
  AppRoute,
  DatasetItem,
  PlatformOverviewResponse,
} from './types/agri';
import { TRANSLATIONS, type LanguageCode } from './i18n/translations';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { TopBar } from './components/layout/TopBar';
import { ErrorState } from './components/ui/EmptyState';
import { HomePage } from './pages/HomePage';
import { PredictionPage } from './pages/PredictionPage';
import { MarketsPage } from './pages/MarketsPage';
import { IntelligencePage } from './pages/IntelligencePage';
import { ToolsPage } from './pages/ToolsPage';

export const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>('home');
  const [language, setLanguage] = useState<LanguageCode>('en');

  const [backendHealthy, setBackendHealthy] = useState(false);
  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [activeDatasetId, setActiveDatasetId] = useState<number | null>(null);
  const [overview, setOverview] = useState<PlatformOverviewResponse | null>(null);

  const [selectedCommodity, setSelectedCommodity] = useState('');
  const [selectedMarket, setSelectedMarket] = useState('');

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  const loadPlatformData = useCallback(async (preferredDatasetId?: number) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [health, dsList] = await Promise.all([
        getHealth(),
        datasetService.getDatasets(),
      ]);

      setBackendHealthy(health.status === 'healthy');
      setDatasets(dsList);

      const targetId =
        preferredDatasetId !== undefined
          ? preferredDatasetId
          : dsList.length > 0
          ? dsList[0].id
          : null;

      setActiveDatasetId(targetId);

      const ov = await marketService.getOverview(targetId);
      setOverview(ov);

      if (ov.commodities.length > 0) {
        setSelectedCommodity((prev) =>
          prev && ov.commodities.includes(prev) ? prev : ov.commodities[0]
        );
      } else {
        setSelectedCommodity('');
      }

      if (ov.markets.length > 0) {
        setSelectedMarket((prev) =>
          prev && ov.markets.includes(prev) ? prev : ov.markets[0]
        );
      } else {
        setSelectedMarket('');
      }
    } catch (err) {
      setBackendHealthy(false);
      setErrorMsg(
        err instanceof ApiError
          ? err.detail
          : 'Unable to reach FastAPI backend at http://127.0.0.1:8000.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlatformData();
  }, [loadPlatformData]);

  useEffect(() => {
    if (!selectedCommodity) return;
    marketService
      .getLocations(selectedCommodity, activeDatasetId)
      .then((res) => {
        if (res.markets.length > 0) {
          setSelectedMarket((prev) =>
            prev && res.markets.includes(prev) ? prev : res.markets[0]
          );
        }
      })
      .catch(() => {
        // Handled cleanly
      });
  }, [selectedCommodity, activeDatasetId]);

  const pageTitles: Record<AppRoute, string> = {
    home: t.navHome,
    prediction: t.navPrediction,
    markets: t.navMarkets,
    intelligence: t.navIntelligence,
    tools: t.navTools,
  };

  const commodities = overview?.commodities || [];
  const markets = overview?.markets || [];
  const topBarAlerts =
    overview && overview.total_records > 0
      ? [
          {
            title: 'Synthetic Demo Dataset Active',
            detail: `${overview.total_records} records loaded across ${overview.markets.join(', ')}.`,
          },
        ]
      : [];

  return (
    <div className="flex min-h-screen bg-[#F2F8F2] text-[#20352A]">
      <Sidebar
        activeRoute={route}
        onNavigate={setRoute}
        backendHealthy={backendHealthy}
        language={language}
        onChangeLanguage={setLanguage}
        t={t}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={pageTitles[route]}
          commodities={commodities}
          selectedCommodity={selectedCommodity}
          onSelectCommodity={setSelectedCommodity}
          markets={markets}
          selectedMarket={selectedMarket}
          onSelectMarket={setSelectedMarket}
          onNavigate={setRoute}
          alerts={topBarAlerts}
          backendHealthy={backendHealthy}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {errorMsg ? (
            <ErrorState
              title="Backend Connection Issue"
              description={errorMsg}
              onRetry={() => void loadPlatformData(activeDatasetId ?? undefined)}
            />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={route}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                {route === 'home' && (
                  <HomePage
                    overview={overview}
                    datasets={datasets}
                    activeDatasetId={activeDatasetId}
                    selectedCommodity={selectedCommodity}
                    selectedMarket={selectedMarket}
                    onSelectCommodity={setSelectedCommodity}
                    onNavigate={setRoute}
                    loading={loading}
                  />
                )}
                {route === 'prediction' && (
                  <PredictionPage
                    commodity={selectedCommodity}
                    market={selectedMarket}
                    activeDatasetId={activeDatasetId}
                  />
                )}
                {route === 'markets' && (
                  <MarketsPage
                    commodity={selectedCommodity}
                    market={selectedMarket}
                    activeDatasetId={activeDatasetId}
                    overview={overview}
                    onSelectMarket={setSelectedMarket}
                  />
                )}
                {route === 'intelligence' && (
                  <IntelligencePage
                    commodity={selectedCommodity}
                    market={selectedMarket}
                    activeDatasetId={activeDatasetId}
                  />
                )}
                {route === 'tools' && (
                  <ToolsPage
                    t={t}
                    language={language}
                    onChangeLanguage={setLanguage}
                    datasets={datasets}
                    activeDatasetId={activeDatasetId}
                    onSelectDataset={(id) => void loadPlatformData(id)}
                    onUploadSuccess={loadPlatformData}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      <MobileNav activeRoute={route} onNavigate={setRoute} t={t} />
    </div>
  );
};

export default App;
