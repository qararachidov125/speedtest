import React, { useState, useEffect, useCallback } from 'react';
import { 
  TestPhase, TestMetrics, TestResult, TestSettings, ServerInfo, ClientInfo 
} from './types/speedtest';
import { DEFAULT_SERVERS, fetchClientInfo } from './services/ipService';
import { speedTester } from './services/networkTester';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SpeedGauge } from './components/SpeedGauge';
import { MetricCard } from './components/MetricCard';
import { LiveGraph } from './components/LiveGraph';
import { ResultScorecard } from './components/ResultScorecard';
import { ServerSelector } from './components/ServerSelector';
import { TestHistory } from './components/TestHistory';
import { SettingsModal } from './components/SettingsModal';
import { ArrowDown, ArrowUp, Activity, ShieldCheck, Wifi, MapPin } from 'lucide-react';

const DEFAULT_SETTINGS: TestSettings = {
  unit: 'mbps',
  streamCount: 4,
  durationSeconds: 10,
  pingSamples: 8,
  playSound: true,
  enableBufferbloat: true,
  theme: 'cyber-dark',
};

const INITIAL_METRICS: TestMetrics = {
  ping: { current: 0, min: 0, max: 0, avg: 0, jitter: 0, samples: [] },
  download: { current: 0, peak: 0, avg: 0, bytesLoaded: 0, progress: 0 },
  upload: { current: 0, peak: 0, avg: 0, bytesSent: 0, progress: 0 },
  bufferbloat: {
    downloadLatency: 0,
    uploadLatency: 0,
    unloadedLatency: 0,
    diffMs: 0,
    grade: 'A',
    score: 95,
  },
  packetLoss: 0,
  throughputHistory: [],
};

export default function App() {
  const [phase, setPhase] = useState<TestPhase>('idle');
  const [metrics, setMetrics] = useState<TestMetrics>(INITIAL_METRICS);
  const [currentResult, setCurrentResult] = useState<TestResult | null>(null);
  const [server, setServer] = useState<ServerInfo>(DEFAULT_SERVERS[0]);
  const [client, setClient] = useState<ClientInfo | null>(null);
  const [settings, setSettings] = useState<TestSettings>(() => {
    try {
      const saved = localStorage.getItem('speedtest_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [history, setHistory] = useState<TestResult[]>(() => {
    try {
      const saved = localStorage.getItem('speedtest_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal open/close states
  const [isServerModalOpen, setIsServerModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Fetch client location info on startup
  useEffect(() => {
    fetchClientInfo().then((info) => {
      setClient(info);
    });
  }, []);

  // Save settings when modified
  const handleUpdateSettings = (newSettings: TestSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem('speedtest_settings', JSON.stringify(newSettings));
    } catch {
      // ignore
    }
  };

  // Clear test history
  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('speedtest_history');
    } catch {
      // ignore
    }
  };

  // Run speed test
  const startTest = useCallback(async () => {
    if (phase !== 'idle' && phase !== 'completed' && phase !== 'error') {
      return;
    }

    setPhase('finding_server');
    setMetrics(INITIAL_METRICS);
    setCurrentResult(null);

    const clientInfo = client || {
      ip: 'Detecting...',
      isp: 'Broadband Provider',
      city: 'Local Area',
      region: '',
      country: 'Global Connection',
      countryCode: 'UN',
    };

    try {
      const result = await speedTester.runTest(
        server,
        clientInfo,
        settings,
        (currentMetrics, phaseName) => {
          setMetrics({ ...currentMetrics });
          setPhase(phaseName as TestPhase);
        }
      );

      setCurrentResult(result);
      setPhase('completed');

      // Append to history and persist
      setHistory((prev) => {
        const next = [result, ...prev].slice(0, 50); // keep last 50
        try {
          localStorage.setItem('speedtest_history', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    } catch (err: unknown) {
      if ((err as Error)?.message === 'Test cancelled') {
        setPhase('idle');
      } else {
        setPhase('error');
      }
    }
  }, [phase, client, server, settings]);

  const cancelTest = () => {
    speedTester.cancel();
    setPhase('idle');
  };

  // Keyboard shortcut listener: Space or Enter to start test
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.code === 'Space' || e.code === 'Enter') &&
        (phase === 'idle' || phase === 'completed') &&
        !isServerModalOpen &&
        !isHistoryOpen &&
        !isSettingsOpen
      ) {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
          return;
        }
        e.preventDefault();
        startTest();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, isServerModalOpen, isHistoryOpen, isSettingsOpen, startTest]);

  // Derive current speed for gauge depending on active phase
  let currentGaugeSpeed = 0;
  let currentProgress = 0;

  if (phase === 'download') {
    currentGaugeSpeed = metrics.download.current;
    currentProgress = metrics.download.progress;
  } else if (phase === 'upload') {
    currentGaugeSpeed = metrics.upload.current;
    currentProgress = metrics.upload.progress;
  } else if (phase === 'ping') {
    currentGaugeSpeed = metrics.ping.current;
    currentProgress = 100;
  } else if (phase === 'completed' && currentResult) {
    currentGaugeSpeed = currentResult.download;
    currentProgress = 100;
  }

  // Format unit value display
  const formatSpeedVal = (mbps: number) => {
    if (settings.unit === 'gbps') return (mbps / 1000).toFixed(2);
    if (settings.unit === 'mbs') return (mbps / 8).toFixed(1);
    if (settings.unit === 'kbps') return (mbps * 1000).toFixed(0);
    return mbps.toFixed(1);
  };

  const unitLabel = settings.unit === 'gbps' ? 'Gbps' : settings.unit === 'mbs' ? 'MB/s' : settings.unit === 'kbps' ? 'Kbps' : 'Mbps';

  const isTesting = phase !== 'idle' && phase !== 'completed' && phase !== 'error';

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D17] text-slate-100 speed-radial-bg speed-grid">
      {/* Top Header */}
      <Header
        server={server}
        client={client}
        historyCount={history.length}
        onOpenServerModal={() => setIsServerModalOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isTesting={isTesting}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col justify-between">
        {/* Top Metric Cards Row - Requested: Big font & clear metric readouts */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
          {/* PING */}
          <MetricCard
            id="metric-ping"
            title="Ping / Latency"
            value={metrics.ping.avg > 0 ? metrics.ping.avg : '--'}
            unit="ms"
            subLabel="Jitter"
            subValue={metrics.ping.jitter > 0 ? `${metrics.ping.jitter} ms` : undefined}
            icon={Activity}
            colorScheme="emerald"
            isActive={phase === 'ping'}
            isCompleted={metrics.ping.avg > 0}
          />

          {/* DOWNLOAD */}
          <MetricCard
            id="metric-download"
            title="Download"
            value={
              metrics.download.current > 0 || phase === 'completed'
                ? formatSpeedVal(metrics.download.current || metrics.download.avg)
                : '--'
            }
            unit={unitLabel}
            subLabel="Peak"
            subValue={
              metrics.download.peak > 0
                ? `${formatSpeedVal(metrics.download.peak)} ${unitLabel}`
                : undefined
            }
            icon={ArrowDown}
            colorScheme="cyan"
            isActive={phase === 'download'}
            isCompleted={metrics.download.avg > 0}
          />

          {/* UPLOAD */}
          <MetricCard
            id="metric-upload"
            title="Upload"
            value={
              metrics.upload.current > 0 || phase === 'completed'
                ? formatSpeedVal(metrics.upload.current || metrics.upload.avg)
                : '--'
            }
            unit={unitLabel}
            subLabel="Peak"
            subValue={
              metrics.upload.peak > 0
                ? `${formatSpeedVal(metrics.upload.peak)} ${unitLabel}`
                : undefined
            }
            icon={ArrowUp}
            colorScheme="purple"
            isActive={phase === 'upload'}
            isCompleted={metrics.upload.avg > 0}
          />

          {/* BUFFERBLOAT / PACKET LOSS */}
          <MetricCard
            id="metric-bufferbloat"
            title="Bufferbloat"
            value={phase === 'completed' ? `Grade ${metrics.bufferbloat.grade}` : '--'}
            unit={phase === 'completed' ? 'Rating' : ''}
            subLabel="Packet Loss"
            subValue={`${metrics.packetLoss}%`}
            icon={ShieldCheck}
            colorScheme="amber"
            isActive={phase === 'bufferbloat'}
            isCompleted={phase === 'completed'}
          />
        </div>

        {/* Center Section: Either Completed Result Scorecard OR Active Speed Gauge */}
        <div className="flex-1 flex flex-col items-center justify-center my-2 sm:my-4">
          {phase === 'completed' && currentResult ? (
            <ResultScorecard
              result={currentResult}
              unit={settings.unit}
              onRetest={startTest}
            />
          ) : (
            <div className="w-full flex flex-col items-center">
              <SpeedGauge
                phase={phase}
                currentSpeed={currentGaugeSpeed}
                maxSpeed={1000}
                unit={settings.unit}
                progress={currentProgress}
                onStart={startTest}
                onCancel={cancelTest}
              />

              {/* Real-time telemetry graph under the gauge when testing */}
              {isTesting && metrics.throughputHistory.length > 1 && (
                <div className="w-full max-w-2xl mt-4">
                  <LiveGraph
                    data={metrics.throughputHistory}
                    maxSpeed={Math.max(50, metrics.download.peak, metrics.upload.peak)}
                    currentPhase={phase}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Client & Server Quick Info Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono-stat text-slate-400">
          <div className="flex items-center gap-4">
            {/* ISP & IP */}
            <div className="flex items-center gap-2">
              <Wifi className="w-4 h-4 text-cyan-400" />
              <span>
                <strong className="text-slate-200">{client?.isp || 'Broadband ISP'}</strong>
                {client?.ip ? ` (${client.ip})` : ''}
              </span>
            </div>

            {/* City */}
            {client?.city && (
              <div className="hidden sm:flex items-center gap-1.5 text-slate-500">
                <MapPin className="w-3.5 h-3.5" />
                <span>{client.city}, {client.country}</span>
              </div>
            )}
          </div>

          {/* Active Server */}
          <button
            onClick={() => setIsServerModalOpen(true)}
            disabled={isTesting}
            className="flex items-center gap-1.5 text-slate-300 hover:text-cyan-400 transition-colors cursor-pointer"
          >
            <span>Server:</span>
            <strong className="text-white underline decoration-cyan-500/50 decoration-2 underline-offset-2">
              {server.name}
            </strong>
            <span className="text-slate-500">({server.location})</span>
          </button>
        </div>
      </main>

      {/* Footer */}
      <Footer client={client} server={server} />

      {/* Modals & Drawers */}
      <ServerSelector
        selectedServer={server}
        onSelectServer={(s) => setServer(s)}
        isOpen={isServerModalOpen}
        onClose={() => setIsServerModalOpen(false)}
      />

      <TestHistory
        history={history}
        unit={settings.unit}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onClearHistory={handleClearHistory}
      />

      <SettingsModal
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
