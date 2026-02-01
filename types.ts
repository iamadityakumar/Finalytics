export interface Asset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  change7d: number;
  change30d: number;
  isHigh: boolean; // Trading near 24h high
  isLow: boolean;  // Trading near 24h low
  currency?: string;
  history: { time: string; price: number }[];
}

export interface AssetSection {
  id: string;
  title: string;
  type: 'crypto' | 'stocks_in' | 'stocks_us' | 'forex';
  assets: Asset[];
}

export interface MarketVibeData {
  score: number; // 0 to 100
  sentiment: 'Greed' | 'Fear' | 'Neutral' | 'Excited' | 'Panic';
  summary: string;
  sources?: { title: string; uri: string }[];
  loading: boolean;
}

export type Theme = 'light' | 'dark';

export interface User {
  isLoggedIn: boolean;
  name?: string;
  avatar?: string;
}