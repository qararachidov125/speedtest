# Speedtest - High-Precision Network Benchmark

A modern, high-precision internet speed test web application inspired by Speedtest. Built with React, TypeScript, Tailwind CSS, and Motion. Features large display typography, real-time speedometer gauges, live throughput graphs, latency jitter calculation, loaded bufferbloat testing, and test history persistence.

## 🚀 Quick Start (Testing Locally)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Preview production build locally:**
   ```bash
   npm run preview
   ```

---

## 🌐 Deploying to Vercel

This project is fully pre-configured for **Vercel** with `vercel.json` and static build exports.

### Option 1: Vercel CLI
```bash
npm i -g vercel
vercel
```

### Option 2: GitHub / Git Push
1. Push this repository to GitHub/GitLab.
2. Import the repository into your [Vercel Dashboard](https://vercel.com/new).
3. Vercel automatically detects the Vite preset:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

---

## ⚡ Features
- **Big Bold Typography**: Ultra-readable, high-impact numbers and gauge scales.
- **Multi-Stream Speed Engine**: High-throughput download & upload testing via parallel streams.
- **Low-Latency Ping & Jitter**: Statistical multi-sample RTT probes with min/max/average & standard deviation.
- **Bufferbloat & Loaded Latency**: Measures connection performance under active traffic.
- **Real-Time Data Curve**: Dynamic SVG throughput graph matching gauge acceleration.
- **Server Selection**: Choose from geographically distributed edge servers or test multi-CDN points.
- **ISP & IP Auto-Discovery**: Automatic client IP, ASN, and provider info.
- **Test History & Export**: Automatic local storage logs, CSV export, and shareable scorecard.
- **Gaming & Streaming Readiness Score**: Real-time evaluation of 4K streaming, cloud gaming, video calling, and VR capability.
