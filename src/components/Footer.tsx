import React from 'react';
import { ClientInfo, ServerInfo } from '../types/speedtest';
import { Shield, Wifi, HardDriveDownload, Sparkles } from 'lucide-react';

interface FooterProps {
  client: ClientInfo | null;
  server: ServerInfo;
}

export const Footer: React.FC<FooterProps> = ({ client, server }) => {
  return (
    <footer id="speedtest-footer" className="w-full border-t border-slate-800/80 bg-slate-950/80 py-8 px-4 sm:px-6 lg:px-8 mt-12">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono-stat">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase mb-1.5">
              <Wifi className="w-4 h-4" /> Client IP & ISP
            </div>
            <div className="text-slate-200 font-semibold truncate">{client?.ip || 'Detecting...'}</div>
            <div className="text-slate-400 truncate">{client?.isp || 'Broadband'}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-purple-400 font-bold uppercase mb-1.5">
              <HardDriveDownload className="w-4 h-4" /> Server Node
            </div>
            <div className="text-slate-200 font-semibold truncate">{server.name}</div>
            <div className="text-slate-400 truncate">{server.location} &bull; {server.sponsor}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase mb-1.5">
              <Shield className="w-4 h-4" /> Test Protocol
            </div>
            <div className="text-slate-200 font-semibold">Multi-Stream HTTP/3 & TCP</div>
            <div className="text-slate-400">Zero-cache dynamic buffer</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2 text-amber-400 font-bold uppercase mb-1.5">
              <Sparkles className="w-4 h-4" /> Hotkey Shortcut
            </div>
            <div className="text-slate-200 font-semibold">Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300">Space</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-cyan-300">Enter</kbd></div>
            <div className="text-slate-400">Instant test trigger</div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-4 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono-stat text-slate-500">
          <p>© {new Date().getFullYear()} SPEEDTEST PRO. High precision broadband benchmark engine.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Ready for Vercel & Local Deployment</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
