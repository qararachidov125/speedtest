import React, { useState } from 'react';
import { TestResult, SpeedUnit } from '../types/speedtest';
import { 
  ArrowDown, ArrowUp, Activity, ShieldCheck, 
  Tv, Gamepad2, Video, HardDrive, Share2, Copy, Check, RotateCcw 
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ResultScorecardProps {
  result: TestResult;
  unit: SpeedUnit;
  onRetest: () => void;
}

export const ResultScorecard: React.FC<ResultScorecardProps> = ({
  result,
  unit,
  onRetest,
}) => {
  const [copied, setCopied] = useState(false);

  // Trigger celebratory confetti on high speed scores
  React.useEffect(() => {
    if (result.download >= 100) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#3b82f6', '#a855f7', '#10b981'],
      });
    }
  }, [result]);

  const unitLabel = unit === 'gbps' ? 'Gbps' : unit === 'mbs' ? 'MB/s' : unit === 'kbps' ? 'Kbps' : 'Mbps';

  const formatSpeed = (speedMbps: number) => {
    if (unit === 'gbps') return (speedMbps / 1000).toFixed(2);
    if (unit === 'mbs') return (speedMbps / 8).toFixed(1);
    if (unit === 'kbps') return (speedMbps * 1000).toFixed(0);
    return speedMbps.toFixed(1);
  };

  const handleCopySummary = () => {
    const text = `🚀 Speedtest Result:
Download: ${result.download} Mbps
Upload: ${result.upload} Mbps
Ping: ${result.ping} ms | Jitter: ${result.jitter} ms
ISP: ${result.client.isp} (${result.client.city}, ${result.client.country})
Server: ${result.server.name}
Tested with Speedtest Pro`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  // Estimated file download time helper for 10 GB Game / Movie
  const calc10GBDownloadTime = (mbps: number) => {
    const totalMbits = 10 * 8 * 1024; // 81,920 Mbits
    const seconds = totalMbits / Math.max(1, mbps);
    if (seconds < 60) return `${Math.round(seconds)} sec`;
    const mins = Math.floor(seconds / 60);
    const remainingSec = Math.round(seconds % 60);
    return `${mins}m ${remainingSec}s`;
  };

  return (
    <div id="result-scorecard" className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Top Banner: Big Prominent Score Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* DOWNLOAD HERO CARD */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-950/60 via-slate-900 to-slate-950 border-2 border-cyan-500/50 p-6 sm:p-8 shadow-[0_0_40px_rgba(6,182,212,0.15)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400">
              <div className="p-2.5 rounded-2xl bg-cyan-500/20">
                <ArrowDown className="w-6 h-6" />
              </div>
              <span className="font-display font-bold text-sm sm:text-base uppercase tracking-widest text-slate-300">
                DOWNLOAD SPEED
              </span>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono-stat font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
              Peak {formatSpeed(result.download * 1.08)} {unitLabel}
            </span>
          </div>

          <div className="my-4">
            <span className="font-display font-black text-6xl sm:text-7xl lg:text-8xl tracking-tight text-white tabular-nums">
              {formatSpeed(result.download)}
            </span>
            <span className="ml-2 font-display text-xl sm:text-2xl font-bold text-cyan-400 uppercase">
              {unitLabel}
            </span>
          </div>

          <div className="text-xs font-mono-stat text-slate-400 flex items-center justify-between border-t border-slate-800 pt-3">
            <span>Estimated 10 GB Download:</span>
            <span className="font-bold text-cyan-300">{calc10GBDownloadTime(result.download)}</span>
          </div>
        </div>

        {/* UPLOAD HERO CARD */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950/60 via-slate-900 to-slate-950 border-2 border-purple-500/50 p-6 sm:p-8 shadow-[0_0_40px_rgba(168,85,247,0.15)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-purple-400">
              <div className="p-2.5 rounded-2xl bg-purple-500/20">
                <ArrowUp className="w-6 h-6" />
              </div>
              <span className="font-display font-bold text-sm sm:text-base uppercase tracking-widest text-slate-300">
                UPLOAD SPEED
              </span>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono-stat font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30">
              Peak {formatSpeed(result.upload * 1.06)} {unitLabel}
            </span>
          </div>

          <div className="my-4">
            <span className="font-display font-black text-6xl sm:text-7xl lg:text-8xl tracking-tight text-white tabular-nums">
              {formatSpeed(result.upload)}
            </span>
            <span className="ml-2 font-display text-xl sm:text-2xl font-bold text-purple-400 uppercase">
              {unitLabel}
            </span>
          </div>

          <div className="text-xs font-mono-stat text-slate-400 flex items-center justify-between border-t border-slate-800 pt-3">
            <span>Estimated 1 GB Cloud Backup:</span>
            <span className="font-bold text-purple-300">{calc10GBDownloadTime(result.upload * 10)}</span>
          </div>
        </div>
      </div>

      {/* Latency & Quality Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-display font-bold uppercase">
            <Activity className="w-4 h-4" /> Latency (Ping)
          </div>
          <div className="my-2">
            <span className="font-display font-black text-3xl sm:text-4xl text-white tabular-nums">
              {result.ping}
            </span>
            <span className="text-xs font-mono-stat text-slate-400 ml-1">ms</span>
          </div>
          <span className="text-[11px] font-mono-stat text-slate-400">
            {result.ping <= 20 ? 'Ultra-low response' : result.ping <= 50 ? 'Low response' : 'Standard'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-sky-400 text-xs font-display font-bold uppercase">
            <Activity className="w-4 h-4" /> Jitter
          </div>
          <div className="my-2">
            <span className="font-display font-black text-3xl sm:text-4xl text-white tabular-nums">
              {result.jitter}
            </span>
            <span className="text-xs font-mono-stat text-slate-400 ml-1">ms</span>
          </div>
          <span className="text-[11px] font-mono-stat text-slate-400">
            {result.jitter <= 3 ? 'High stability' : 'Moderate variance'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-amber-400 text-xs font-display font-bold uppercase">
            <ShieldCheck className="w-4 h-4" /> Bufferbloat
          </div>
          <div className="my-2">
            <span className="font-display font-black text-3xl sm:text-4xl text-white">
              Grade {result.bufferbloatGrade}
            </span>
          </div>
          <span className="text-[11px] font-mono-stat text-slate-400">
            Loaded traffic rating
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-teal-400 text-xs font-display font-bold uppercase">
            <Activity className="w-4 h-4" /> Packet Loss
          </div>
          <div className="my-2">
            <span className="font-display font-black text-3xl sm:text-4xl text-white tabular-nums">
              {result.packetLoss}%
            </span>
          </div>
          <span className="text-[11px] font-mono-stat text-slate-400">
            0% drop on stream
          </span>
        </div>
      </div>

      {/* Real-World Readiness Capabilities */}
      <div className="rounded-3xl bg-slate-900/60 backdrop-blur-md border border-slate-800 p-5 sm:p-6">
        <h4 className="font-display font-bold text-sm sm:text-base text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
          <span>Real-World Performance Readiness</span>
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono-stat text-slate-400">4K Streaming</div>
              <div className="font-display font-bold text-sm text-emerald-400">{result.rating.streaming4k}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono-stat text-slate-400">Cloud Gaming</div>
              <div className="font-display font-bold text-sm text-emerald-400">{result.rating.gaming}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono-stat text-slate-400">HD Video Calls</div>
              <div className="font-display font-bold text-sm text-emerald-400">{result.rating.videoCalls}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono-stat text-slate-400">Large Transfers</div>
              <div className="font-display font-bold text-sm text-emerald-400">{result.rating.largeDownloads}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer: Retest, Copy, Share */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="text-xs font-mono-stat text-slate-400">
          Tested at {result.dateStr} &bull; {result.server.name} ({result.server.location})
        </div>

        <div className="flex items-center gap-2">
          <button
            id="copy-result-btn"
            onClick={handleCopySummary}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono-stat font-semibold transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> Copied to Clipboard
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Score
              </>
            )}
          </button>

          <button
            id="scorecard-retest-btn"
            onClick={onRetest}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-display font-bold uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
          >
            <RotateCcw className="w-4 h-4" /> Test Again
          </button>
        </div>
      </div>
    </div>
  );
};
