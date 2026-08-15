import React, { useState } from 'react';
import { ServerInfo } from '../types/speedtest';
import { DEFAULT_SERVERS } from '../services/ipService';
import { Server, Globe, Check, X, Search, Zap, Plus } from 'lucide-react';

interface ServerSelectorProps {
  selectedServer: ServerInfo;
  onSelectServer: (server: ServerInfo) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const ServerSelector: React.FC<ServerSelectorProps> = ({
  selectedServer,
  onSelectServer,
  isOpen,
  onClose,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customHost, setCustomHost] = useState('');
  const [customName, setCustomName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  if (!isOpen) return null;

  const filteredServers = DEFAULT_SERVERS.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.sponsor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customHost) return;
    const newServer: ServerInfo = {
      id: 'custom-' + Date.now(),
      name: customName || customHost,
      location: 'Custom Endpoint',
      country: 'Global',
      countryCode: 'UN',
      host: customHost,
      sponsor: 'Self-Hosted / Proxy',
      isCustom: true,
    };
    onSelectServer(newServer);
    onClose();
  };

  return (
    <div id="server-selector-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="relative w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">Select Test Server</h3>
              <p className="text-xs font-mono-stat text-slate-400">Choose an optimal edge CDN node or test target</p>
            </div>
          </div>
          <button
            id="close-server-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search input */}
        <div className="mt-4 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="server-search-input"
            type="text"
            placeholder="Search by city, country, or provider..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        {/* Server list */}
        <div className="mt-4 max-h-72 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {filteredServers.map((server) => {
            const isSelected = selectedServer.id === server.id;
            return (
              <button
                key={server.id}
                onClick={() => {
                  onSelectServer(server);
                  onClose();
                }}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border transition-all text-left ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-500/80 text-white shadow-md'
                    : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-200">
                    <Globe className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                      {server.name}
                      {server.id === 'cf-auto' && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-stat bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono-stat text-slate-400">
                      {server.location} &bull; {server.sponsor}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-xs font-mono-stat text-slate-400 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-emerald-400" />
                      <span>Anycast</span>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Server option */}
        <div className="mt-4 pt-3 border-t border-slate-800">
          {!showCustomInput ? (
            <button
              onClick={() => setShowCustomInput(true)}
              className="flex items-center gap-2 text-xs font-mono-stat text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add custom speed test target endpoint
            </button>
          ) : (
            <form onSubmit={handleAddCustom} className="space-y-2 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Server Label (e.g. My Home Lab)"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
                <input
                  type="text"
                  placeholder="Hostname (e.g. speed.example.com)"
                  value={customHost}
                  onChange={(e) => setCustomHost(e.target.value)}
                  required
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomInput(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white"
                >
                  Save & Select
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
