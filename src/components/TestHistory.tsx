import React from 'react';
import { TestResult, SpeedUnit } from '../types/speedtest';
import { History, Trash2, Download, X, ArrowDown, ArrowUp, Activity } from 'lucide-react';

interface TestHistoryProps {
  history: TestResult[];
  unit: SpeedUnit;
  isOpen: boolean;
  onClose: () => void;
  onClearHistory: () => void;
}

export const TestHistory: React.FC<TestHistoryProps> = ({
  history,
  unit,
  isOpen,
  onClose,
  onClearHistory,
}) => {
  if (!isOpen) return null;

  const unitLabel = unit === 'gbps' ? 'Gbps' : unit === 'mbs' ? 'MB/s' : unit === 'kbps' ? 'Kbps' : 'Mbps';

  const formatSpeed = (speedMbps: number) => {
    if (unit === 'gbps') return (speedMbps / 1000).toFixed(2);
    if (unit === 'mbs') return (speedMbps / 8).toFixed(1);
    if (unit === 'kbps') return (speedMbps * 1000).toFixed(0);
    return speedMbps.toFixed(1);
  };

  const handleExportCSV = () => {
    if (history.length === 0) return;
    const headers = ['Date', 'Download (Mbps)', 'Upload (Mbps)', 'Ping (ms)', 'Jitter (ms)', 'ISP', 'Server'];
    const rows = history.map((h) => [
      `"${h.dateStr}"`,
      h.download,
      h.upload,
      h.ping,
      h.jitter,
      `"${h.client.isp}"`,
      `"${h.server.name}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `speedtest_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="test-history-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl p-6 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">Speed Test History</h3>
              <p className="text-xs font-mono-stat text-slate-400">
                {history.length} saved benchmark results
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History List */}
        <div className="my-4 flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {history.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-sm font-mono-stat">
              No historical tests recorded yet. Run a speed test to track performance trends over time!
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-mono-stat text-slate-400 flex items-center gap-2">
                    <span>{item.dateStr}</span>
                    <span>&bull;</span>
                    <span className="text-slate-300 font-semibold">{item.server.name}</span>
                  </div>
                  <div className="text-[11px] font-mono-stat text-slate-500 mt-0.5">
                    ISP: {item.client.isp} ({item.client.city || 'Local'})
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  {/* Download */}
                  <div className="flex items-center gap-1.5">
                    <ArrowDown className="w-4 h-4 text-cyan-400" />
                    <div>
                      <div className="font-display font-bold text-base text-white tabular-nums">
                        {formatSpeed(item.download)}
                      </div>
                      <div className="text-[10px] font-mono-stat text-cyan-400 uppercase">{unitLabel}</div>
                    </div>
                  </div>

                  {/* Upload */}
                  <div className="flex items-center gap-1.5">
                    <ArrowUp className="w-4 h-4 text-purple-400" />
                    <div>
                      <div className="font-display font-bold text-base text-white tabular-nums">
                        {formatSpeed(item.upload)}
                      </div>
                      <div className="text-[10px] font-mono-stat text-purple-400 uppercase">{unitLabel}</div>
                    </div>
                  </div>

                  {/* Ping */}
                  <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    <div>
                      <div className="font-display font-bold text-sm text-slate-200 tabular-nums">
                        {item.ping} <span className="text-[10px] font-mono-stat text-slate-400">ms</span>
                      </div>
                      <div className="text-[10px] font-mono-stat text-slate-500">
                        &plusmn;{item.jitter}ms
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {history.length > 0 && (
          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={onClearHistory}
              className="flex items-center gap-1.5 text-xs font-mono-stat text-rose-400 hover:text-rose-300 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono-stat font-semibold text-slate-200 transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
