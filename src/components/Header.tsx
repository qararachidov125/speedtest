import React from 'react';
import { ServerInfo, ClientInfo } from '../types/speedtest';
import { Zap, Server, History, Settings, Globe, Maximize, Minimize } from 'lucide-react';

interface HeaderProps {
  server: ServerInfo;
  client: ClientInfo | null;
  historyCount: number;
  onOpenServerModal: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  isTesting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  server,
  client,
  historyCount,
  onOpenServerModal,
  onOpenHistory,
  onOpenSettings,
  isTesting,
}) => {
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <header id="speedtest-header" className="w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-sky-500 to-purple-600 p-[2px] shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400/20" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-xl tracking-wider text-white">
                SPEEDTEST
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-stat font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 uppercase tracking-wider">
                PRO
              </span>
            </div>
            <p className="text-[10px] font-mono-stat text-slate-400 hidden sm:block">
              Precision Broadband Telemetry
            </p>
          </div>
        </div>

        {/* Center/Quick Info: ISP & Server Badge */}
        <div className="hidden md:flex items-center gap-2">
          {client && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-mono-stat text-slate-300">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span className="truncate max-w-[140px] font-medium">{client.isp}</span>
              <span className="text-slate-500">&bull;</span>
              <span className="text-slate-400">{client.city || client.country}</span>
            </div>
          )}

          <button
            onClick={onOpenServerModal}
            disabled={isTesting}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-xs font-mono-stat text-slate-300 transition-all ${
              isTesting ? 'opacity-60 cursor-not-allowed' : 'hover:text-white'
            }`}
          >
            <Server className="w-3.5 h-3.5 text-purple-400" />
            <span className="font-semibold text-white truncate max-w-[130px]">{server.name}</span>
            <span className="text-[10px] text-cyan-400 uppercase">Change</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            id="open-history-btn"
            onClick={onOpenHistory}
            className="relative p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Test History"
          >
            <History className="w-4 h-4" />
            {historyCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-mono-stat font-bold flex items-center justify-center">
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>

          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors hidden sm:flex"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
