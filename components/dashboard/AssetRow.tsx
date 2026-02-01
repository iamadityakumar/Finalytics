import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Asset } from '../../types';
import { AssetChart } from '../charts/AssetChart';
import { formatCurrency, getHistoricalData } from '../../services/marketDataService';
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus, Clock } from 'lucide-react';

interface AssetRowProps {
  asset: Asset;
}

export const AssetRow: React.FC<AssetRowProps> = ({ asset }) => {
  const [expanded, setExpanded] = useState(false);
  const prevPriceRef = useRef(asset.price);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const [timeRange, setTimeRange] = useState<'15m' | '4h' | '1d' | '7d' | '1m' | '1y'>('1d');
  const [chartData, setChartData] = useState(asset.history);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const isPositive = asset.change24h >= 0;
  const color = isPositive ? '#10b981' : '#ef4444'; // emerald-500 : red-500

  // Detect price changes for flash animation
  useEffect(() => {
    if (asset.price > prevPriceRef.current) {
      setFlash('up');
    } else if (asset.price < prevPriceRef.current) {
      setFlash('down');
    }
    prevPriceRef.current = asset.price;

    const timer = setTimeout(() => setFlash(null), 800);
    return () => clearTimeout(timer);
  }, [asset.price]);

  // Fetch initial data on expand if default 1d is selected
  useEffect(() => {
    if (expanded) {
      setLoadingHistory(true);
      getHistoricalData(asset.symbol, timeRange).then(data => {
        setChartData(data);
        setLoadingHistory(false);
      });
    }
  }, [expanded]);

  return (
    <div className="border-b border-gray-200/50 dark:border-gray-700/50 last:border-0">
      <div
        onClick={() => setExpanded(!expanded)}
        className={`flex items-center justify-between p-4 cursor-pointer transition-all duration-300 relative overflow-hidden ${expanded ? 'bg-white/40 dark:bg-white/10' : 'hover:bg-white/30 dark:hover:bg-white/5'
          }`}
      >
        {/* Flash Background Effect */}
        <div
          className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${flash === 'up' ? 'bg-emerald-500/10' : flash === 'down' ? 'bg-red-500/10' : 'opacity-0'
            }`}
        />

        {/* Icon & Name */}
        <div className="flex items-center gap-4 relative z-10">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg transition-transform duration-300 ${isPositive ? 'bg-emerald-500' : 'bg-red-500'}`}>
            <span className="font-bold text-xs">{asset.symbol}</span>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-gray-100">{asset.name}</h4>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              {asset.isHigh && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300 animate-pulse">New High</span>}
              {asset.isLow && <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 animate-pulse">New Low</span>}
              {!asset.isHigh && !asset.isLow && <span>Vol: Normal</span>}
            </div>
          </div>
        </div>

        {/* Price Info */}
        <div className="text-right relative z-10">
          <div className={`font-bold transition-colors duration-300 ${flash === 'up' ? 'text-emerald-600 dark:text-emerald-400' :
            flash === 'down' ? 'text-red-600 dark:text-red-400' :
              'text-gray-900 dark:text-gray-100'
            }`}>
            {formatCurrency(asset.price, asset.currency)}
          </div>
          <div className={`text-xs font-medium flex items-center justify-end gap-1 ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(asset.change24h).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Expanded Chart Area */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-gray-50/50 dark:bg-black/20"
          >
            <div className="p-4 pt-0">
              <div className="flex justify-between items-center px-2 pt-4 text-xs text-gray-500">
                {/* Time Range Selector */}
                <div className="flex bg-gray-200 dark:bg-gray-800 rounded-lg p-1 gap-1">
                  {(['15m', '4h', '1d', '7d', '1m', '1y'] as const).map((range) => (
                    <button
                      key={range}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTimeRange(range);
                        setLoadingHistory(true);
                        // Fetch new data
                        getHistoricalData(asset.symbol, range).then(data => {
                          setChartData(data);
                          setLoadingHistory(false);
                        });
                      }}
                      className={`px-2 py-1 rounded-md transition-all ${timeRange === range
                        ? 'bg-white dark:bg-gray-700 text-black dark:text-white shadow-sm font-medium'
                        : 'hover:bg-gray-300 dark:hover:bg-gray-700/50'
                        }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>

                <div className="flex gap-4">
                  <span className="flex flex-col items-end">
                    <span className="text-[10px] uppercase opacity-70">Source</span>
                    <span className={`flex items-center gap-1 font-medium ${['BTC', 'ETH', 'SOL'].includes(asset.symbol) ? 'text-blue-500 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}>
                      {['BTC', 'ETH', 'SOL'].includes(asset.symbol) ? 'CoinGecko' : 'Simulated'}
                    </span>
                  </span>
                </div>
              </div>

              {loadingHistory ? (
                <div className="h-48 w-full mt-4 flex items-center justify-center text-gray-400">
                  <div className="animate-spin mr-2"><Clock size={16} /></div>
                  Fetching data...
                </div>
              ) : (
                <AssetChart data={chartData} color={color} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};