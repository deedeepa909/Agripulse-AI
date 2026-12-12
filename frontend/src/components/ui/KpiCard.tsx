import React from 'react';
import { motion } from 'framer-motion';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  delta?: string;
  deltaPositive?: boolean;
  icon: React.ReactNode;
  delay?: number;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  delta,
  deltaPositive = true,
  icon,
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="rounded-2xl border border-[#8BAF91]/30 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#185C43]/75">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#123C2C] tabular-nums sm:text-[1.7rem]">
            {value}
          </p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF1E2] text-[#185C43]">
          {icon}
        </div>
      </div>

      {(subtitle || delta) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DDF1E2] pt-3 text-xs">
          {delta ? (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold tabular-nums ${
                deltaPositive
                  ? 'bg-[#DDF1E2] text-[#185C43]'
                  : 'bg-[#123C2C]/10 text-[#123C2C]'
              }`}
            >
              {delta}
            </span>
          ) : (
            <span />
          )}
          {subtitle && <span className="text-[#185C43]/80">{subtitle}</span>}
        </div>
      )}
    </motion.div>
  );
};
