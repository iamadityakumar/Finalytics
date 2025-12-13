import { Asset, AssetSection } from "../types";

const generateHistory = (basePrice: number, points: number = 20) => {
  const data = [];
  let price = basePrice;
  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.5) * (basePrice * 0.05);
    price += change;
    data.push({
      time: `${i}h`,
      price: parseFloat(price.toFixed(2))
    });
  }
  return data;
};

const createAsset = (id: string, symbol: string, name: string, basePrice: number): Asset => {
  const currentPrice = basePrice + (Math.random() - 0.5) * 10;
  const change24h = (Math.random() - 0.5) * 5;
  
  return {
    id,
    symbol,
    name,
    price: parseFloat(currentPrice.toFixed(2)),
    change24h: parseFloat(change24h.toFixed(2)),
    change7d: parseFloat(((Math.random() - 0.5) * 15).toFixed(2)),
    change30d: parseFloat(((Math.random() - 0.5) * 30).toFixed(2)),
    isHigh: change24h > 2,
    isLow: change24h < -2,
    history: generateHistory(basePrice),
  };
};

// Simulation helper to update a single asset
const updateAssetPrice = (asset: Asset): Asset => {
  const volatility = 0.005; // 0.5% volatility
  const changePercent = (Math.random() - 0.5) * volatility;
  const changeAmount = asset.price * changePercent;
  const newPrice = asset.price + changeAmount;

  // Correlate 24h change with current move
  const newChange24h = asset.change24h + (changePercent * 100);

  // Update history: remove first, add new
  const newHistory = [...asset.history];
  if (newHistory.length > 0) {
    newHistory.shift();
  }
  newHistory.push({
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    price: parseFloat(newPrice.toFixed(2))
  });

  return {
    ...asset,
    price: parseFloat(newPrice.toFixed(2)),
    change24h: parseFloat(newChange24h.toFixed(2)),
    history: newHistory,
    isHigh: newChange24h > 3,
    isLow: newChange24h < -3
  };
};

export const subscribeToMarketUpdates = (
  callback: (updater: (sections: AssetSection[]) => AssetSection[]) => void
) => {
  // Simulate WebSocket heartbeat / tick
  const interval = setInterval(() => {
    callback((currentSections) => {
      return currentSections.map(section => ({
        ...section,
        assets: section.assets.map(asset => {
          // 30% chance to update any given asset per tick
          if (Math.random() < 0.3) {
            return updateAssetPrice(asset);
          }
          return asset;
        })
      }));
    });
  }, 1500); // 1.5 second tick

  return () => clearInterval(interval);
};

export const getInitialSections = (): AssetSection[] => [
  {
    id: 'crypto-1',
    title: 'Cryptocurrency',
    type: 'crypto',
    assets: [
      createAsset('btc', 'BTC', 'Bitcoin', 64000),
      createAsset('eth', 'ETH', 'Ethereum', 3400),
      createAsset('sol', 'SOL', 'Solana', 145),
    ]
  },
  {
    id: 'stocks-us-1',
    title: 'US Stocks',
    type: 'stocks_us',
    assets: [
      createAsset('aapl', 'AAPL', 'Apple Inc.', 175),
      createAsset('nvda', 'NVDA', 'NVIDIA Corp.', 880),
      createAsset('tsla', 'TSLA', 'Tesla Inc.', 170),
    ]
  },
  {
    id: 'stocks-in-1',
    title: 'Indian Stocks',
    type: 'stocks_in',
    assets: [
      createAsset('infy', 'INFY', 'Infosys', 18),
      createAsset('rel', 'RELIANCE', 'Reliance Ind.', 35),
      createAsset('hdfc', 'HDFCBANK', 'HDFC Bank', 19),
    ]
  }
];

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(value);
};