import React from 'react';

type BadgeVariant = 'emerald' | 'mint' | 'forest' | 'sage';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  pulse?: boolean;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  emerald: 'bg-[#DDF1E2] text-[#185C43] border-[#8BAF91]/40',
  mint: 'bg-[#F2F8F2] text-[#23865B] border-[#48A66A]/30',
  forest: 'bg-[#123C2C] text-[#FFFFFF] border-[#185C43]',
  sage: 'bg-[#FFFFFF] text-[#185C43] border-[#8BAF91]/50',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  variant = 'emerald',
  pulse = false,
  icon,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight ${VARIANT_CLASSES[variant]}`}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#48A66A] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#23865B]" />
        </span>
      )}
      {icon}
      <span>{label}</span>
    </span>
  );
};
