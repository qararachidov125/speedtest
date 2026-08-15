import React from 'react';
import { ThroughputPoint } from '../types/speedtest';

interface LiveGraphProps {
  data: ThroughputPoint[];
  maxSpeed: number;
  currentPhase: string;
}

export const LiveGraph: React.FC<LiveGraphProps> = ({ data, maxSpeed, currentPhase }) => {
  if (data.length < 2) {
    return (
      <div id="live-throughput-graph-empty" className="w-full h-24 rounded-2xl bg-slate-900/40 border border-slate-800/60 flex items-center justify-center text-xs font-mono-stat text-slate-500">
        Throughput telemetry graph will render live during test
      </div>
    );
  }

  // Calculate SVG path
  const width = 600;
  const height = 100;
  const padding = 10;

  const yMax = Math.max(10, maxSpeed * 1.15);

  const points = data.map((d, index) => {
    const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
    const y = height - padding - (d.speedMbps / yMax) * (height - 2 * padding);
    return { x, y, speed: d.speedMbps, phase: d.phase };
  });

  const pathD = points.reduce((acc, curr, i) => {
    if (i === 0) return `M ${curr.x} ${curr.y}`;
    // Smooth Bezier curve
    const prev = points[i - 1];
    const cx = (prev.x + curr.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  const isUpload = currentPhase === 'upload';
  const strokeColor = isUpload ? '#a855f7' : '#06b6d4';
  const fillGradientId = isUpload ? 'uploadAreaGrad' : 'downloadAreaGrad';

  return (
    <div id="live-throughput-graph" className="w-full rounded-2xl bg-slate-900/60 backdrop-blur-md border border-slate-800/80 p-3 overflow-hidden shadow-inner">
      <div className="flex items-center justify-between text-xs font-mono-stat text-slate-400 mb-1 px-1">
        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: strokeColor }} />
          Real-Time Throughput Stream
        </span>
        <span className="text-slate-400 font-bold">{Math.round(maxSpeed)} Mbps Peak</span>
      </div>

      <div className="relative w-full h-20 sm:h-24">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full preserve-3d" preserveAspectRatio="none">
          <defs>
            <linearGradient id="downloadAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="uploadAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1="0" y1={height * 0.25} x2={width} y2={height * 0.25} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <line x1="0" y1={height * 0.5} x2={width} y2={height * 0.5} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <line x1="0" y1={height * 0.75} x2={width} y2={height * 0.75} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />

          {/* Area fill under curve */}
          <path d={areaD} fill={`url(#${fillGradientId})`} />

          {/* Curve stroke */}
          <path d={pathD} fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" />

          {/* Current pulse dot on head */}
          {points.length > 0 && (
            <circle
              cx={points[points.length - 1].x}
              cy={points[points.length - 1].y}
              r="4"
              fill="#ffffff"
              stroke={strokeColor}
              strokeWidth="2"
              className="animate-pulse"
            />
          )}
        </svg>
      </div>
    </div>
  );
};
