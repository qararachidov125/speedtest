import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  unit: string;
  subValue?: string;
  subLabel?: string;
  icon: LucideIcon;
  colorScheme: 'cyan' | 'purple' | 'emerald' | 'amber' | 'rose';
  isActive?: boolean;
  isCompleted?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  unit,
  subValue,
  subLabel,
  icon: Icon,
  colorScheme,
  isActive = false,
  isCompleted = false,
}) => {
  const colorMap = {
    cyan: {
      border: 'border-cyan-500/40',
      activeBorder: 'border-cyan-400',
      bgGlow: 'bg-cyan-950/30',
      activeGlow: 'shadow-[0_0_25px_rgba(6,182,212,0.25)]',
      textAccent: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10 text-cyan-400',
    },
    purple: {
      border: 'border-purple-500/40',
      activeBorder: 'border-purple-400',
      bgGlow: 'bg-purple-950/30',
      activeGlow: 'shadow-[0_0_25px_rgba(168,85,247,0.25)]',
      textAccent: 'text-purple-400',
      iconBg: 'bg-purple-500/10 text-purple-400',
    },
    emerald: {
      border: 'border-emerald-500/40',
      activeBorder: 'border-emerald-400',
      bgGlow: 'bg-emerald-950/30',
      activeGlow: 'shadow-[0_0_25px_rgba(16,185,129,0.25)]',
      textAccent: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
    },
    amber: {
      border: 'border-amber-500/40',
      activeBorder: 'border-amber-400',
      bgGlow: 'bg-amber-950/30',
      activeGlow: 'shadow-[0_0_25px_rgba(245,158,11,0.25)]',
      textAccent: 'text-amber-400',
      iconBg: 'bg-amber-500/10 text-amber-400',
    },
    rose: {
      border: 'border-rose-500/40',
      activeBorder: 'border-rose-400',
      bgGlow: 'bg-rose-950/30',
      activeGlow: 'shadow-[0_0_25px_rgba(244,63,94,0.25)]',
      textAccent: 'text-rose-400',
      iconBg: 'bg-rose-500/10 text-rose-400',
    },
  };

  const scheme = colorMap[colorScheme];

  return (
    <div
      id={id}
      className={`relative overflow-hidden rounded-2xl bg-slate-900/70 backdrop-blur-xl border transition-all duration-300 p-4 sm:p-5 flex flex-col justify-between ${
        isActive
          ? `${scheme.activeBorder} ${scheme.activeGlow} ${scheme.bgGlow} scale-[1.02]`
          : isCompleted
          ? 'border-slate-700/80 hover:border-slate-600'
          : 'border-slate-800/80 opacity-80'
      }`}
    >
      {/* Top row: Label and Icon */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-xl ${scheme.iconBg}`}>
            <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span className="text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-slate-400">
            {title}
          </span>
        </div>

        {isActive && (
          <span className="flex h-2 w-2 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${scheme.textAccent} opacity-75`} />
            <span className={`relative inline-flex rounded-full h-2 w-2 ${scheme.textAccent}`} />
          </span>
        )}
      </div>

      {/* Main Big Number readout - Requested: big font */}
      <div className="flex items-baseline gap-2 my-1">
        <span className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-white tabular-nums">
          {value}
        </span>
        <span className={`text-xs sm:text-sm md:text-base font-display font-bold uppercase tracking-wider ${scheme.textAccent}`}>
          {unit}
        </span>
      </div>

      {/* Sub metrics (e.g. Jitter or peak or loaded latency) */}
      {subValue !== undefined && subLabel && (
        <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono-stat text-slate-400">
          <span className="text-slate-500">{subLabel}</span>
          <span className="font-semibold text-slate-300">{subValue}</span>
        </div>
      )}
    </div>
  );
};
