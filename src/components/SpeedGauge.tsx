import React from 'react';
import { motion } from 'motion/react';
import { TestPhase, SpeedUnit } from '../types/speedtest';
import { ArrowDown, ArrowUp, Activity, Play, RotateCcw } from 'lucide-react';

interface SpeedGaugeProps {
  phase: TestPhase;
  currentSpeed: number;
  maxSpeed: number;
  unit: SpeedUnit;
  progress: number;
  onStart: () => void;
  onCancel: () => void;
}

// Map speed to gauge angle (-135 deg to +135 deg => 270 degree total sweep)
// Uses log-like scaling so low speeds (1-10 Mbps) and high speeds (100-1000 Mbps) both have clear dynamic range
function speedToAngle(speed: number): number {
  if (speed <= 0) return -135;
  if (speed >= 1000) return 135;

  // Logarithmic scale breakdown:
  // 0 -> -135
  // 1 -> -110
  // 10 -> -60
  // 50 -> -15
  // 100 -> +25
  // 500 -> +95
  // 1000 -> +135
  const normalized = Math.log10(Math.max(1, speed)) / 3; // 0 to 1 for 1 to 1000
  const angle = -135 + normalized * 270;
  return Math.min(135, Math.max(-135, angle));
}

export const SpeedGauge: React.FC<SpeedGaugeProps> = ({
  phase,
  currentSpeed,
  unit,
  progress,
  onStart,
  onCancel,
}) => {
  const angle = speedToAngle(currentSpeed);
  const isTesting = phase !== 'idle' && phase !== 'completed' && phase !== 'error';

  // Display unit label
  const unitLabel = unit === 'gbps' ? 'Gbps' : unit === 'mbs' ? 'MB/s' : unit === 'kbps' ? 'Kbps' : 'Mbps';

  // Unit converted speed
  const displaySpeed = unit === 'gbps' 
    ? (currentSpeed / 1000).toFixed(2)
    : unit === 'mbs'
    ? (currentSpeed / 8).toFixed(1)
    : unit === 'kbps'
    ? (currentSpeed * 1000).toFixed(0)
    : currentSpeed.toFixed(1);

  // Theme colors depending on phase
  const isDownload = phase === 'download';
  const isUpload = phase === 'upload';
  const isPing = phase === 'ping';

  const activeColor = isDownload
    ? '#06b6d4' // Cyan
    : isUpload
    ? '#a855f7' // Purple
    : isPing
    ? '#10b981' // Emerald
    : '#38bdf8';

  const gaugeRadius = 145;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * gaugeRadius;
  // Sweep is 270 deg (75% of full circle)
  const arcLength = circumference * 0.75;
  // Progress fraction (0 to 1) based on current angle (-135 to 135)
  const angleFraction = Math.max(0, Math.min(1, (angle + 135) / 270));
  const strokeDashoffset = arcLength - angleFraction * arcLength;

  const ticks = [
    { label: '0', val: 0 },
    { label: '5', val: 5 },
    { label: '25', val: 25 },
    { label: '50', val: 50 },
    { label: '100', val: 100 },
    { label: '250', val: 250 },
    { label: '500', val: 500 },
    { label: '1G', val: 1000 },
  ];

  return (
    <div id="speed-gauge-container" className="relative flex flex-col items-center justify-center select-none py-2 md:py-4">
      {/* Background glow effects */}
      <div 
        className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
        style={{
          backgroundColor: isTesting ? activeColor : '#0284c7',
        }}
      />

      {/* Main Gauge SVG */}
      <div className="relative w-[310px] h-[310px] sm:w-[380px] sm:h-[380px] md:w-[440px] md:h-[440px] flex items-center justify-center">
        <svg
          viewBox="0 0 360 360"
          className="w-full h-full transform -rotate-90 origin-center"
        >
          {/* Defs for gradients */}
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id="activeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={activeColor} />
              <stop offset="100%" stopColor={isUpload ? '#ec4899' : '#38bdf8'} />
            </linearGradient>
            <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Track Arc (270 degrees sweep) */}
          <circle
            cx="180"
            cy="180"
            r={gaugeRadius}
            fill="none"
            stroke="rgba(30, 41, 59, 0.6)"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={-circumference * 0.125}
            strokeLinecap="round"
          />

          {/* Outer Decorative Track Tick Ring */}
          <circle
            cx="180"
            cy="180"
            r={gaugeRadius + 14}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1.5"
            strokeDasharray="2 12"
            strokeDashoffset={-circumference * 0.125}
          />

          {/* Active Speed Meter Arc with Glow */}
          {isTesting && (
            <motion.circle
              cx="180"
              cy="180"
              r={gaugeRadius}
              fill="none"
              stroke="url(#activeGradient)"
              strokeWidth={strokeWidth + 2}
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeDashoffset={strokeDashoffset - circumference * 0.125}
              strokeLinecap="round"
              filter="url(#gaugeGlow)"
              transition={{ type: 'spring', damping: 25, stiffness: 120 }}
            />
          )}
        </svg>

        {/* Dial Ticks & Scale Markings */}
        <div className="absolute inset-0 pointer-events-none">
          {ticks.map((tick) => {
            const tickAngle = speedToAngle(tick.val);
            const rad = ((tickAngle - 90) * Math.PI) / 180;
            const rOffset = 148;
            const cx = 50 + (rOffset / 180) * 50 * Math.cos(rad);
            const cy = 50 + (rOffset / 180) * 50 * Math.sin(rad);

            return (
              <div
                key={tick.label}
                className="absolute text-[10px] sm:text-xs font-mono-stat font-bold text-slate-400 transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${cx}%`,
                  top: `${cy}%`,
                }}
              >
                {tick.label}
              </div>
            );
          })}
        </div>

        {/* Center Content: IDLE "GO" Button OR ACTIVE Large Speed Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          {phase === 'idle' ? (
            <motion.button
              id="start-speedtest-btn"
              onClick={onStart}
              whileHover={{ scale: 1.06, boxShadow: '0 0 45px rgba(6, 182, 212, 0.6)' }}
              whileTap={{ scale: 0.94 }}
              className="group relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-500/60 flex flex-col items-center justify-center cursor-pointer shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all duration-300"
            >
              {/* Pulsing ring */}
              <div className="absolute inset-0 rounded-full border border-cyan-400 opacity-40 animate-ping pointer-events-none" />
              
              <span className="font-display text-5xl sm:text-6xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-200 to-cyan-300 drop-shadow-md group-hover:from-white group-hover:to-cyan-200">
                GO
              </span>
              <span className="text-[11px] font-mono-stat tracking-widest text-cyan-400/80 uppercase mt-1 flex items-center gap-1">
                <Play className="w-3 h-3 fill-current" /> START TEST
              </span>
            </motion.button>
          ) : (
            <div className="flex flex-col items-center justify-center">
              {/* Phase status indicator pill */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/60 backdrop-blur-md mb-1 shadow-sm">
                {isDownload && <ArrowDown className="w-3.5 h-3.5 text-cyan-400 animate-bounce" />}
                {isUpload && <ArrowUp className="w-3.5 h-3.5 text-purple-400 animate-bounce" />}
                {isPing && <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />}
                <span className="text-xs font-mono-stat font-semibold tracking-wider uppercase text-slate-200">
                  {phase === 'finding_server' && 'Finding Server'}
                  {phase === 'ping' && 'Testing Latency'}
                  {phase === 'download' && 'Measuring Download'}
                  {phase === 'upload' && 'Measuring Upload'}
                  {phase === 'completed' && 'Test Completed'}
                  {phase === 'error' && 'Test Error'}
                </span>
              </div>

              {/* HUGE SPEED DISPLAY NUMBER - Requested by user: Big font */}
              <motion.div
                key={displaySpeed}
                initial={{ scale: 0.95, opacity: 0.9 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex items-baseline justify-center tracking-tighter"
              >
                <span
                  id="active-speed-value"
                  className="font-display font-black text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-white tabular-nums drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]"
                  style={{
                    color: isTesting ? '#ffffff' : '#f8fafc',
                    textShadow: isTesting ? `0 0 35px ${activeColor}88` : 'none',
                  }}
                >
                  {displaySpeed}
                </span>
              </motion.div>

              {/* Big Speed Unit */}
              <span
                id="active-speed-unit"
                className="text-lg sm:text-2xl md:text-3xl font-display font-bold uppercase tracking-widest -mt-2 sm:-mt-3"
                style={{ color: activeColor }}
              >
                {unitLabel}
              </span>

              {/* Cancel / Retest Button */}
              <div className="mt-3">
                {isTesting ? (
                  <button
                    id="cancel-speedtest-btn"
                    onClick={onCancel}
                    className="px-4 py-1.5 rounded-full text-xs font-mono-stat font-bold uppercase tracking-wider text-rose-300 bg-rose-950/40 border border-rose-800/60 hover:bg-rose-900/60 transition-colors shadow-sm"
                  >
                    Cancel Test
                  </button>
                ) : (
                  <button
                    id="retest-btn"
                    onClick={onStart}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-display font-bold uppercase tracking-wider text-slate-100 bg-cyan-600 hover:bg-cyan-500 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                  >
                    <RotateCcw className="w-4 h-4" /> Test Again
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar under gauge during active test */}
      {isTesting && (
        <div className="w-64 sm:w-80 md:w-96 mt-2">
          <div className="flex justify-between text-[11px] font-mono-stat text-slate-400 mb-1">
            <span>{phase.toUpperCase()}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: activeColor }}
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut', duration: 0.2 }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
