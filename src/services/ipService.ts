import { ClientInfo, ServerInfo } from '../types/speedtest';

// Reliable list of global edge test endpoints and CDN nodes
export const DEFAULT_SERVERS: ServerInfo[] = [
  {
    id: 'cf-auto',
    name: 'Cloudflare Edge Anycast',
    location: 'Nearest Global Pop',
    country: 'Global',
    countryCode: 'UN',
    host: 'cloudflare.com',
    sponsor: 'Cloudflare CDN',
  },
  {
    id: 'aws-us-east',
    name: 'US East (N. Virginia)',
    location: 'Ashburn, VA',
    country: 'United States',
    countryCode: 'US',
    host: 'us-east-1.speedtest.net',
    sponsor: 'AWS Global Accelerator',
  },
  {
    id: 'aws-us-west',
    name: 'US West (Oregon)',
    location: 'Portland, OR',
    country: 'United States',
    countryCode: 'US',
    host: 'us-west-2.speedtest.net',
    sponsor: 'AWS Backbone',
  },
  {
    id: 'eu-frankfurt',
    name: 'Europe Central',
    location: 'Frankfurt',
    country: 'Germany',
    countryCode: 'DE',
    host: 'eu-central-1.speedtest.net',
    sponsor: 'DE-CIX Exchange',
  },
  {
    id: 'eu-london',
    name: 'Europe West',
    location: 'London',
    country: 'United Kingdom',
    countryCode: 'GB',
    host: 'lon.speedtest.net',
    sponsor: 'LINX Telehouse',
  },
  {
    id: 'ap-tokyo',
    name: 'Asia Pacific (Tokyo)',
    location: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    host: 'ap-northeast-1.speedtest.net',
    sponsor: 'JPIX Tokyo',
  },
  {
    id: 'ap-singapore',
    name: 'Asia South (Singapore)',
    location: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    host: 'ap-southeast-1.speedtest.net',
    sponsor: 'SingTel / Equinix',
  },
  {
    id: 'sa-saopaulo',
    name: 'South America',
    location: 'São Paulo',
    country: 'Brazil',
    countryCode: 'BR',
    host: 'sa-east-1.speedtest.net',
    sponsor: 'IX.br São Paulo',
  },
  {
    id: 'au-sydney',
    name: 'Oceania (Sydney)',
    location: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    host: 'ap-southeast-2.speedtest.net',
    sponsor: 'Equinix SY1',
  }
];

export async function fetchClientInfo(): Promise<ClientInfo> {
  // Try ipapi first, then fallback
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return {
        ip: data.ip || '192.168.1.1',
        isp: data.org || data.asn || 'Broadband ISP',
        city: data.city || 'Local Area',
        region: data.region || '',
        country: data.country_name || 'Your Country',
        countryCode: (data.country_code || 'US').toUpperCase(),
        asn: data.asn || '',
        org: data.org || '',
        latitude: data.latitude,
        longitude: data.longitude,
      };
    }
  } catch {
    // Fallback 2: ip-api.com or ipify
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('https://api.ipify.org?format=json', { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return {
        ip: data.ip || '192.168.1.1',
        isp: 'Local Broadband Provider',
        city: 'Local Area',
        region: '',
        country: 'Global Connection',
        countryCode: 'UN',
      };
    }
  } catch {
    // offline or cors fallback
  }

  return {
    ip: '127.0.0.1 (Local)',
    isp: 'High-Speed Broadband',
    city: 'Direct Fiber / Cable',
    region: 'Online',
    country: 'Broadband Connection',
    countryCode: 'US',
  };
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
