import React from 'react';
import { AlertCircle, Leaf, Loader2, RefreshCw } from 'lucide-react';

interface StateProps {
  title: string;
  description: string;
  onRetry?: () => void;
}

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading live agricultural market data...',
}) => (
  <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#8BAF91]/30 bg-white p-8 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF1E2] text-[#185C43]">
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
    <p className="mt-4 text-sm font-semibold text-[#123C2C]">{message}</p>
    <p className="mt-1 text-xs text-[#185C43]/75">Syncing with FastAPI backend</p>
  </div>
);

export const ErrorState: React.FC<StateProps> = ({ title, description, onRetry }) => (
  <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-[#185C43]/25 bg-white p-8 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF1E2] text-[#123C2C]">
      <AlertCircle className="h-6 w-6" />
    </div>
    <h3 className="mt-4 text-base font-bold text-[#123C2C]">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-[#185C43]/85">{description}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#185C43] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#123C2C]"
      >
        <RefreshCw className="h-4 w-4" />
        Retry Connection
      </button>
    )}
  </div>
);

export const EmptyState: React.FC<StateProps> = ({ title, description, onRetry }) => (
  <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#8BAF91] bg-[#F2F8F2]/70 p-8 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF1E2] text-[#23865B]">
      <Leaf className="h-6 w-6" />
    </div>
    <h3 className="mt-4 text-base font-bold text-[#123C2C]">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-[#185C43]/80">{description}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#8BAF91] bg-white px-4 py-2 text-sm font-semibold text-[#123C2C] transition-colors hover:bg-[#DDF1E2]"
      >
        <RefreshCw className="h-4 w-4" />
        Refresh
      </button>
    )}
  </div>
);
