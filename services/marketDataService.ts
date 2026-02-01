/// <reference types="vite/client" />
import { Asset, AssetSection } from "../types";

const generateHistory = (basePrice: number, points: number = 20, variance: number = 0.05) => {
  const data = [];
  let price = basePrice;
  for (let i = 0; i < points; i++) {
    const change = (Math.random() - 0.5) * (basePrice * variance);
    price += change;
    data.push({
      time: `${i}`, // Simplified time label
      price: parseFloat(price.toFixed(2))
    });
  }
  return data;
};

export const getHistoricalData = async (symbol: string, range: '15m' | '4h' | '1d' | '7d' | '1m' | '1y') => {

  // 1. Check if it's a supported Crypto (Use CoinGecko)
  const cryptoMap: Record<string, string> = {
    'BTC': 'bitcoin',
    'ETH': 'ethereum',
    'SOL': 'solana'
  };

  if (cryptoMap[symbol]) {
    try {
      const daysMap: Record<string, string> = {
        '15m': '1', // CoinGecko min is 1 day (5 min intervals)
        '4h': '1',
        '1d': '1',
        '7d': '7',
        '1m': '30',
        '1y': '365'
      };

      const days = daysMap[range] || '1';
      const response = await fetch(`/api/coingecko/coins/${cryptoMap[symbol]}/market_chart?vs_currency=usd&days=${days}`);
      if (!response.ok) throw new Error('CoinGecko API Error');

      const data = await response.json();
      const prices = data.prices; // Array of [timestamp, price]

      // Format data for chart
      return prices.map((point: [number, number]) => {
        const date = new Date(point[0]);
        let label = '';

        if (range === '1d' || range === '4h' || range === '15m') {
          label = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (range === '7d' || range === '1m') {
          label = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        } else {
          label = date.toLocaleDateString([], { month: 'short', year: '2-digit' });
        }

        return {
          time: label,
          price: point[1]
        };
      });

    } catch (e) {
      console.warn("Falling back to simulation for crypto due to API error/rate-limit:", e);
      // Fall through to simulation below
    }
  }

  // 2. Fallback / Stock Simulation (Mock Data)
  await new Promise(resolve => setTimeout(resolve, 600));

  let points = 20;
  let variance = 0.05;
  let basePrice = 100; // Default

  // Logic to make the mock data feel distinct for each range
  switch (range) {
    case '15m':
      points = 15;
      variance = 0.002;
      break;
    case '4h':
      points = 24;
      variance = 0.01;
      break;
    case '1d':
      points = 48;
      variance = 0.02;
      break;
    case '7d':
      points = 7;
      variance = 0.05;
      break;
    case '1m':
      points = 30;
      variance = 0.10;
      break;
    case '1y':
      points = 12;
      variance = 0.30;
      break;
  }

  // Get current price estimate based on symbol (mock)
  if (symbol === 'BTC') basePrice = 64000;
  if (symbol === 'ETH') basePrice = 3400;
  if (symbol === 'SOL') basePrice = 145;
  if (symbol === 'AAPL') basePrice = 175;
  if (symbol === 'NVDA') basePrice = 880;

  return generateHistory(basePrice, points, variance).map((pt, i) => {
    // Generate realistic labels
    let label = '';
    if (range === '1d') label = `${Math.floor(9 + i / 2)}:${i % 2 === 0 ? '00' : '30'}`;
    else if (range === '1y') label = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i % 12];
    else label = `${i + 1}`;

    return { ...pt, time: label };
  });
};

const createAsset = (id: string, symbol: string, name: string, basePrice: number, currency: string = 'USD'): Asset => {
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
    currency,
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

// Helper to fetch Indian stocks via Yahoo Proxy
const fetchIndianStocks = async (callback: (updater: (sections: AssetSection[]) => AssetSection[]) => void) => {
  const symbolMap: Record<string, string> = {
    'INFY': 'INFY.NS',
    'RELIANCE': 'RELIANCE.NS',
    'HDFCBANK': 'HDFCBANK.NS'
  };

  try {
    for (const [appSymbol, yahooSymbol] of Object.entries(symbolMap)) {
      // Use the proxy /api/yahoo which routes to query1.finance.yahoo.com
      const res = await fetch(`/api/yahoo/v8/finance/chart/${yahooSymbol}?interval=1m&range=1d`);
      const data = await res.json();

      const result = data.chart?.result?.[0];
      if (result && result.meta) {
        const price = result.meta.regularMarketPrice;
        const prevClose = result.meta.chartPreviousClose;
        const changePercent = ((price - prevClose) / prevClose) * 100;

        callback((currentSections) => {
          return currentSections.map(section => {
            if (section.type !== 'stocks_in') return section;

            return {
              ...section,
              assets: section.assets.map(asset => {
                if (asset.symbol === appSymbol) {
                  const newHistory = [...asset.history];
                  if (newHistory.length > 0) newHistory.shift();
                  newHistory.push({
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    price: price
                  });

                  return {
                    ...asset,
                    price: price,
                    change24h: changePercent,
                    isHigh: changePercent > 2,
                    isLow: changePercent < -2,
                    history: newHistory
                  };
                }
                return asset;
              })
            };
          });
        });
      }
    }
  } catch (e) {
    console.error("Failed to fetch Indian stocks:", e);
  }
};

export const subscribeToMarketUpdates = (
  callback: (updater: (sections: AssetSection[]) => AssetSection[]) => void
) => {
  // Queue for preventing race conditions in state updates
  let isUpdating = false;
  const apiKey = import.meta.env.VITE_FINNHUB_API_KEY;
  let ws: WebSocket | null = null;
  let wsConnected = false;

  // 1. Mock Ticker & Fallback (Ticks every 1.5s)
  const mockInterval = setInterval(() => {
    if (isUpdating) return;
    callback((currentSections) => {
      return currentSections.map(section => {
        // Crypto & Indian Stocks handled by poll
        if (section.type === 'crypto' || section.type === 'stocks_in') return section;

        // US Stocks: Skip simulation only if WS is actively connected
        if (section.type === 'stocks_us' && wsConnected) return section;

        // Otherwise (US stocks when WS is down), simulate
        return {
          ...section,
          assets: section.assets.map(asset => {
            if (Math.random() < 0.3) return updateAssetPrice(asset);
            return asset;
          })
        };
      });
    });
  }, 1500);

  // 2. Real CoinGecko API Access for Crypto (Ticks every 15s)
  const fetchRealCrypto = async () => {
    try {
      isUpdating = true;
      // Use proxy for CoinGecko
      const response = await fetch('/api/coingecko/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true');
      if (!response.ok) return;
      const data = await response.json();

      callback((currentSections) => {
        return currentSections.map(section => {
          if (section.type !== 'crypto') return section;

          return {
            ...section,
            assets: section.assets.map(asset => {
              let apiId = '';
              if (asset.symbol === 'BTC') apiId = 'bitcoin';
              else if (asset.symbol === 'ETH') apiId = 'ethereum';
              else if (asset.symbol === 'SOL') apiId = 'solana';

              if (apiId && data[apiId]) {
                const newPrice = data[apiId].usd;
                const newChange = data[apiId].usd_24h_change;
                const newHistory = [...asset.history];
                if (newHistory.length > 0) newHistory.shift();
                newHistory.push({
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                  price: newPrice
                });

                return {
                  ...asset,
                  price: newPrice,
                  change24h: newChange,
                  isHigh: newChange > 5,
                  isLow: newChange < -5,
                  history: newHistory
                };
              }
              return asset;
            })
          };
        });
      });
    } catch (e) { console.warn("CoinGecko Error", e); } finally { isUpdating = false; }
  };

  // 3. Finnhub Integration (REST + WS)
  if (apiKey) {
    // A. REST Fetch for Initial State (Handles Closed Markets)
    const fetchInitialQuotes = async () => {
      const symbols = ['AAPL', 'NVDA', 'TSLA'];
      const quotes: Record<string, { c: number, d: number, dp: number }> = {};

      for (const symbol of symbols) {
        try {
          const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`);
          const data = await res.json();
          if (data.c) { // c = current price (or close), d = change, dp = percent change
            quotes[symbol] = data;
          }
        } catch (e) {
          console.error(`Failed to fetch quote for ${symbol}`, e);
        }
      }

      callback((currentSections) => {
        return currentSections.map(section => {
          if (section.type !== 'stocks_us') return section;
          return {
            ...section,
            assets: section.assets.map(asset => {
              if (quotes[asset.symbol]) {
                const q = quotes[asset.symbol];
                return {
                  ...asset,
                  price: q.c,
                  change24h: q.dp, // Use API's percent change
                  isHigh: q.dp > 2,
                  isLow: q.dp < -2
                };
              }
              return asset;
            })
          };
        });
      });
    };

    // Call immediately
    fetchInitialQuotes();

    try {
      console.log("Connecting to Finnhub WS...");
      ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`);

      ws.onopen = () => {
        console.log("Finnhub WS Connected");
        wsConnected = true;
        // Subscribe to US Stocks
        ['AAPL', 'NVDA', 'TSLA'].forEach(symbol => {
          ws?.send(JSON.stringify({ type: 'subscribe', symbol: symbol }));
        });
      };

      ws.onclose = () => {
        console.warn("Finnhub WS Closed");
        wsConnected = false;
      };

      ws.onerror = (e) => {
        console.error("Finnhub WS Error", e);
        wsConnected = false;
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === 'trade' && message.data) {
            // console.log("Finnhub Data:", message.data.length, "trades");
            const latestTrades: Record<string, number> = {};
            message.data.forEach((trade: any) => {
              latestTrades[trade.s] = trade.p; // s=symbol, p=price
            });

            callback((currentSections) => {
              return currentSections.map(section => {
                if (section.type !== 'stocks_us') return section;

                return {
                  ...section,
                  assets: section.assets.map(asset => {
                    if (latestTrades[asset.symbol]) {
                      const newPrice = latestTrades[asset.symbol];

                      const oldPrice = asset.price;
                      const diff = newPrice - oldPrice;
                      // Slowly drift the 24h change
                      const newChange24h = asset.change24h + (diff / oldPrice * 100);

                      const newHistory = [...asset.history];
                      if (newHistory.length > 0) newHistory.shift();
                      newHistory.push({
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                        price: newPrice
                      });

                      return {
                        ...asset,
                        price: newPrice,
                        change24h: parseFloat(newChange24h.toFixed(2)),
                        history: newHistory
                      };
                    }
                    return asset;
                  })
                }
              });
            });
          }
        } catch (e) {
          console.error("Finnhub WS Message Error", e);
        }
      };

    } catch (e) {
      console.error("Failed to setup Finnhub WS", e);
      wsConnected = false;
    }
  }

  // Initial fetch and intervals
  fetchRealCrypto();
  const cryptoInterval = setInterval(fetchRealCrypto, 15000);

  // Indian Stocks Polling
  const indianStockInterval = setInterval(() => {
    fetchIndianStocks(callback);
  }, 10000); // Every 10 seconds
  fetchIndianStocks(callback); // Initial

  return () => {
    clearInterval(mockInterval);
    clearInterval(cryptoInterval);
    clearInterval(indianStockInterval);
    if (ws) ws.close();
  };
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
      createAsset('infy', 'INFY', 'Infosys', 1800, 'INR'),
      createAsset('rel', 'RELIANCE', 'Reliance Ind.', 3500, 'INR'),
      createAsset('hdfc', 'HDFCBANK', 'HDFC Bank', 1900, 'INR'),
    ]
  }
];

export const formatCurrency = (value: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(value);
};