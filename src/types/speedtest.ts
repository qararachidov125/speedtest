export type TestPhase = 
  | 'idle' 
  | 'finding_server' 
  | 'ping' 
  | 'download' 
  | 'upload' 
  | 'bufferbloat' 
  | 'completed' 
  | 'error';

export type SpeedUnit = 'mbps' | 'mbs' | 'gbps' | 'kbps';

export interface ServerInfo {
  id: string;
  name: string;
  location: string;
  country: string;
  countryCode: string;
  host: string;
  sponsor: string;
  distanceKm?: number;
  latency?: number;
  isCustom?: boolean;
}

export interface ClientInfo {
  ip: string;
  isp: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  asn?: string;
  org?: string;
  latitude?: number;
  longitude?: number;
}

export interface ThroughputPoint {
  time: number; // elapsed seconds
  speedMbps: number;
  phase: 'download' | 'upload';
}

export interface TestMetrics {
  ping: {
    current: number;
    min: number;
    max: number;
    avg: number;
    jitter: number;
    samples: number[];
  };
  download: {
    current: number;
    peak: number;
    avg: number;
    bytesLoaded: number;
    progress: number; // 0 to 100
  };
  upload: {
    current: number;
    peak: number;
    avg: number;
    bytesSent: number;
    progress: number; // 0 to 100
  };
  bufferbloat: {
    downloadLatency: number;
    uploadLatency: number;
    unloadedLatency: number;
    diffMs: number;
    grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
    score: number; // 0 to 100
  };
  packetLoss: number;
  throughputHistory: ThroughputPoint[];
}

export interface TestResult {
  id: string;
  timestamp: number;
  dateStr: string;
  client: ClientInfo;
  server: ServerInfo;
  ping: number;
  jitter: number;
  download: number;
  upload: number;
  bufferbloatGrade: string;
  packetLoss: number;
  durationSeconds: number;
  rating: {
    streaming4k: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    gaming: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    videoCalls: 'Excellent' | 'Good' | 'Fair' | 'Poor';
    largeDownloads: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  };
}

export interface TestSettings {
  unit: SpeedUnit;
  streamCount: number;
  durationSeconds: number;
  pingSamples: number;
  playSound: boolean;
  enableBufferbloat: boolean;
  theme: 'cyber-dark' | 'oled' | 'neon-slate' | 'light';
}
