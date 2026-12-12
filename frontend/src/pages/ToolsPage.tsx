import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Search,
  UploadCloud,
} from 'lucide-react';
import { datasetService } from '../services/datasetService';
import { ApiError } from '../services/api';
import type { DatasetItem, DatasetRecord } from '../types/agri';
import type { LanguageCode, TranslationDict } from '../i18n/translations';
import { EmptyState, LoadingState } from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatINR, formatNumber } from '../utils/analytics';

interface ToolsPageProps {
  t: TranslationDict;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  datasets: DatasetItem[];
  activeDatasetId: number | null;
  onSelectDataset: (id: number) => void;
  onUploadSuccess: (newDatasetId?: number) => Promise<void>;
}

export const ToolsPage: React.FC<ToolsPageProps> = ({
  t,
  language,
  onChangeLanguage,
  datasets,
  activeDatasetId,
  onSelectDataset,
  onUploadSuccess,
}) => {
  const [selectedId, setSelectedId] = useState<number | null>(
    activeDatasetId ?? datasets[0]?.id ?? null
  );
  const [records, setRecords] = useState<DatasetRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    if (activeDatasetId !== null) {
      setSelectedId(activeDatasetId);
    } else if (datasets.length > 0 && selectedId === null) {
      setSelectedId(datasets[0].id);
    }
  }, [datasets, activeDatasetId, selectedId]);

  useEffect(() => {
    if (selectedId === null) return;
    let active = true;
    setLoadingRecords(true);
    setRecordsError(null);

    datasetService
      .getDatasetRecords(selectedId)
      .then((res) => {
        if (active) {
          setRecords(res.records);
          setPage(1);
        }
      })
      .catch((err) => {
        if (active) {
          setRecordsError(
            err instanceof ApiError ? err.detail : 'Failed to load dataset records'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingRecords(false);
      });

    return () => {
      active = false;
    };
  }, [selectedId]);

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    setUploadMessage(null);
    setUploadError(null);

    try {
      const res = await datasetService.uploadDataset(file, setUploadProgress);
      const rangeStr = res.validation_info?.date_range
        ? ` (${res.validation_info.date_range.start} to ${res.validation_info.date_range.end})`
        : '';
      setUploadMessage(
        `${res.filename} imported as Dataset #${res.dataset_id}: ${formatNumber(
          res.records_saved
        )} records across ${res.commodities}${rangeStr}.`
      );
      setSelectedId(res.dataset_id);
      await onUploadSuccess(res.dataset_id);
    } catch (err) {
      setUploadError(
        err instanceof ApiError
          ? err.detail
          : 'CSV upload failed. Ensure required columns are present.'
      );
    } finally {
      setUploading(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.commodity.toLowerCase().includes(q) ||
        r.market.toLowerCase().includes(q) ||
        r.date.includes(q)
    );
  }, [records, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const paginatedRecords = filteredRecords.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* User Profile & Application Info */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#185C43] font-display text-base font-bold text-white">
            FM
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#123C2C]">
              Farmer Workspace
            </h2>
            <p className="text-xs text-[#185C43]/85">
              AgriPulse AI · Regional Mandi Intelligence (Belagavi, Bengaluru, Hubballi)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#185C43]/75">
              Application & Backend Info
            </p>
            <p className="mt-1 text-xs font-semibold text-[#123C2C]">
              FastAPI + SQLite + Pandas/NumPy/Statsmodels · Version 1.0.0
            </p>
          </div>
          <StatusBadge label="DEMO DATA" variant="mint" />
        </div>
      </div>

      {/* Language Settings Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm">
        <div>
          <h2 className="font-display text-base font-bold text-[#123C2C]">
            {t.languageTitle}
          </h2>
          <p className="text-xs text-[#185C43]/80">
            Switch interface language between English, ಕನ್ನಡ (Kannada), and हिन्दी (Hindi)
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[#8BAF91]/40 bg-[#F2F8F2] p-1">
          {(
            [
              { code: 'en', label: 'English' },
              { code: 'kn', label: 'ಕನ್ನಡ' },
              { code: 'hi', label: 'हिन्दी' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => onChangeLanguage(opt.code)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                language === opt.code
                  ? 'bg-[#185C43] text-white'
                  : 'text-[#185C43] hover:bg-[#DDF1E2]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Upload Card */}
      <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#123C2C]">
              Upload Mandi CSV Dataset
            </h2>
            <p className="mt-1 text-xs text-[#185C43]/80">
              Required columns:{' '}
              <code className="rounded bg-[#F2F8F2] px-1.5 py-0.5 font-semibold text-[#123C2C]">
                Date, Commodity, Market, Modal_Price, Arrival_Quantity
              </code>
            </p>
          </div>
          <StatusBadge label="POST /datasets/upload" variant="mint" />
        </div>

        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#8BAF91] bg-[#F2F8F2]/80 px-6 py-8 text-center transition-colors hover:border-[#23865B] hover:bg-[#DDF1E2]/45">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF1E2] text-[#185C43]">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#123C2C]">
            {uploading
              ? `Uploading & validating CSV (${uploadProgress}%)...`
              : 'Click to choose a CSV file'}
          </p>
          <p className="mt-1 text-xs text-[#185C43]/75">
            Automatically refreshes dashboard KPIs, commodities, markets, and charts
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              void handleFileUpload(f);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>

        {uploading && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DDF1E2]">
            <div
              className="h-full rounded-full bg-[#23865B] transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}

        {uploadMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#48A66A]/40 bg-[#DDF1E2] px-4 py-3 text-xs font-semibold text-[#123C2C]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#185C43]" />
            <span>{uploadMessage}</span>
          </div>
        )}
        {uploadError && (
          <div className="mt-4 rounded-xl border border-[#123C2C]/30 bg-[#123C2C]/5 px-4 py-3 text-xs font-semibold text-[#123C2C]">
            {uploadError}
          </div>
        )}
      </div>

      {/* Datasets List + Records Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#123C2C]">
              Uploaded Datasets
            </h3>
            <span className="rounded-full bg-[#DDF1E2] px-2.5 py-0.5 text-xs font-bold text-[#185C43]">
              {datasets.length}
            </span>
          </div>

          {datasets.length === 0 ? (
            <EmptyState
              title="No Datasets Yet"
              description="Upload your first mandi CSV above to begin."
            />
          ) : (
            <div className="space-y-2.5">
              {datasets.map((ds) => {
                const active = ds.id === selectedId;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(ds.id);
                      onSelectDataset(ds.id);
                    }}
                    className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-[#185C43] bg-[#DDF1E2]/70 shadow-xs'
                        : 'border-[#DDF1E2] bg-[#F2F8F2]/50 hover:border-[#8BAF91]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <FileSpreadsheet className="h-4 w-4 shrink-0 text-[#23865B]" />
                        <p className="truncate text-sm font-bold text-[#123C2C]">
                          {ds.filename}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#185C43]">
                        #{ds.id}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#185C43]/85">
                      Crops: <span className="font-semibold">{ds.commodity}</span>
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#185C43]/80">
                      <span className="font-semibold tabular-nums">
                        {formatNumber(ds.records)} records
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-semibold text-[#23865B]">
                        {ds.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#8BAF91]/35 bg-white p-5 shadow-sm lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[#23865B]" />
              <h3 className="font-display text-base font-bold text-[#123C2C]">
                Dataset Preview Table
              </h3>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#185C43]/60" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter crop, mandi, or date..."
                className="w-full rounded-xl border border-[#8BAF91]/50 bg-[#F2F8F2] py-2 pl-9 pr-3 text-xs font-medium text-[#123C2C] outline-none focus:border-[#185C43]"
              />
            </div>
          </div>

          {loadingRecords ? (
            <LoadingState message="Fetching dataset records..." />
          ) : recordsError ? (
            <EmptyState title="Could Not Load Records" description={recordsError} />
          ) : paginatedRecords.length === 0 ? (
            <EmptyState
              title="No Matching Records"
              description="Try clearing your search filter or selecting another dataset."
            />
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-[#DDF1E2]">
                <table className="min-w-full divide-y divide-[#DDF1E2] text-left text-xs">
                  <thead className="bg-[#F2F8F2] font-bold uppercase tracking-wider text-[#185C43]">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Commodity</th>
                      <th className="px-4 py-3">Market</th>
                      <th className="px-4 py-3 text-right">Modal Price</th>
                      <th className="px-4 py-3 text-right">Arrival Qty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDF1E2]/70 bg-white">
                    {paginatedRecords.map((row, index) => (
                      <tr
                        key={`${row.date}-${row.commodity}-${row.market}-${index}`}
                        className="hover:bg-[#F2F8F2]/60"
                      >
                        <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[#123C2C] tabular-nums">
                          {row.date}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-[#185C43]">
                          {row.commodity}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-[#123C2C]">
                          {row.market}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right font-bold text-[#123C2C] tabular-nums">
                          {formatINR(row.modal_price, 2)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right text-[#185C43] tabular-nums">
                          {formatNumber(row.arrival_quantity, 1)} q
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-[#185C43]">
                <span>
                  Showing {(page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, filteredRecords.length)} of{' '}
                  {formatNumber(filteredRecords.length)} records
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-[#8BAF91]/50 px-3 py-1 font-semibold text-[#123C2C] disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="font-semibold tabular-nums">
                    {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg border border-[#8BAF91]/50 px-3 py-1 font-semibold text-[#123C2C] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
