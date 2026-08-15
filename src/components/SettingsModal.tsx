import React from 'react';
import { TestSettings, SpeedUnit } from '../types/speedtest';
import { Sliders, Volume2, VolumeX, X, Layers, Clock, Gauge } from 'lucide-react';

interface SettingsModalProps {
  settings: TestSettings;
  onUpdateSettings: (newSettings: TestSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const handleUnitChange = (unit: SpeedUnit) => {
    onUpdateSettings({ ...settings, unit });
  };

  const handleStreamsChange = (streamCount: number) => {
    onUpdateSettings({ ...settings, streamCount });
  };

  const handleDurationChange = (durationSeconds: number) => {
    onUpdateSettings({ ...settings, durationSeconds });
  };

  const toggleSound = () => {
    onUpdateSettings({ ...settings, playSound: !settings.playSound });
  };

  return (
    <div id="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white">Speedtest Settings</h3>
              <p className="text-xs font-mono-stat text-slate-400">Customize benchmark stream and metrics format</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Body */}
        <div className="my-5 space-y-5">
          {/* Display Unit */}
          <div>
            <label className="text-xs font-display font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
              <Gauge className="w-4 h-4 text-cyan-400" /> Speed Display Unit
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['mbps', 'mbs', 'gbps', 'kbps'] as SpeedUnit[]).map((u) => {
                const isSelected = settings.unit === u;
                const labels: Record<SpeedUnit, string> = {
                  mbps: 'Mbps (Megabits)',
                  mbs: 'MB/s (Megabytes)',
                  gbps: 'Gbps (Gigabits)',
                  kbps: 'Kbps (Kilobits)',
                };
                return (
                  <button
                    key={u}
                    onClick={() => handleUnitChange(u)}
                    className={`py-2 px-1 rounded-xl text-xs font-mono-stat font-bold uppercase transition-all ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {u.toUpperCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connection Streams */}
          <div>
            <label className="text-xs font-display font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
              <Layers className="w-4 h-4 text-purple-400" /> Concurrent TCP / HTTP Streams
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { count: 1, label: 'Single' },
                { count: 4, label: 'Standard (4)' },
                { count: 8, label: 'Turbo (8)' },
                { count: 16, label: 'Extreme (16)' },
              ].map((s) => {
                const isSelected = settings.streamCount === s.count;
                return (
                  <button
                    key={s.count}
                    onClick={() => handleStreamsChange(s.count)}
                    className={`py-2 px-1 rounded-xl text-xs font-mono-stat font-bold transition-all ${
                      isSelected
                        ? 'bg-purple-500 text-slate-950 shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] font-mono-stat text-slate-500 mt-1">
              Multi-stream saturates modern Gigabit fiber and 5G connections.
            </p>
          </div>

          {/* Test Duration */}
          <div>
            <label className="text-xs font-display font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-2">
              <Clock className="w-4 h-4 text-emerald-400" /> Benchmark Duration per Phase
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((sec) => {
                const isSelected = settings.durationSeconds === sec;
                return (
                  <button
                    key={sec}
                    onClick={() => handleDurationChange(sec)}
                    className={`py-2 px-1 rounded-xl text-xs font-mono-stat font-bold transition-all ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950 shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {sec} Seconds
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sound Effects Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
            <div className="flex items-center gap-3">
              {settings.playSound ? (
                <Volume2 className="w-5 h-5 text-cyan-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-500" />
              )}
              <div>
                <div className="text-sm font-display font-bold text-white">Synthesizer Sound Effects</div>
                <div className="text-xs font-mono-stat text-slate-400">Web Audio cues on start & completion</div>
              </div>
            </div>

            <button
              onClick={toggleSound}
              className={`w-12 h-6 rounded-full transition-colors relative p-1 flex items-center ${
                settings.playSound ? 'bg-cyan-500' : 'bg-slate-800'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.playSound ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Save/Close */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-display font-bold text-xs uppercase tracking-wider text-white transition-colors"
          >
            Apply & Done
          </button>
        </div>
      </div>
    </div>
  );
};
