import React, { useEffect, useState, useRef } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { MarketVibeData } from '../../types';
import { fetchMarketVibe } from '../../services/geminiService';
import { Activity, RefreshCcw, Clock, ExternalLink } from 'lucide-react';

export const MarketVibe: React.FC = () => {
  const [data, setData] = useState<MarketVibeData>({
    score: 50,
    sentiment: 'Neutral',
    summary: 'Analyzing market data...',
    loading: true
  });
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  // Ref to prevent overlapping fetches
  const isFetchingRef = useRef(false);

  const loadData = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    
    setData(prev => ({ ...prev, loading: true }));
    
    try {
      const result = await fetchMarketVibe();
      setData(result);
      setLastUpdated(new Date());
    } finally {
      isFetchingRef.current = false;
    }
  };

  useEffect(() => {
    loadData();

    // Poll for new vibe every 60 seconds
    const interval = setInterval(() => {
      loadData();
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <GlassCard variant="default" className="w-full mb-8 overflow-hidden transition-all duration-500">
      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Left Side: Score & Title */}
        <div className="flex-1 min-w-[200px] flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-2 text-gray-500 dark:text-gray-400">
            <Activity size={18} />
            <span className="text-sm uppercase tracking-wider font-semibold">Market Vibe Score</span>
          </div>
          
          <div className="flex items-end gap-3">
            <h2 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-900 to-emerald-400 dark:from-emerald-400 dark:to-emerald-100">
              {data.score}
            </h2>
            <span className={`text-xl font-medium mb-1.5 px-3 py-0.5 rounded-full bg-white/50 dark:bg-black/30 border border-white/10 ${
               data.score >= 60 ? 'text-emerald-600 dark:text-emerald-400' : 
               data.score <= 30 ? 'text-red-600 dark:text-red-400' : 
               'text-yellow-600 dark:text-yellow-400'
            }`}>
              {data.sentiment}
            </span>
          </div>

          {/* Progress Bar with fixed dark green to light green gradient */}
          <div className="mt-4 w-full">
            <div className="relative h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
              <div 
                className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-emerald-900 to-emerald-400 transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                style={{ width: `${data.score}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] mt-1.5 text-gray-400 font-medium">
              <span>Fear</span>
              <span>Neutral</span>
              <span>Greed</span>
            </div>
          </div>
        </div>

        {/* Right: Summary & Sources */}
        <div className="flex-1 md:border-l md:border-gray-200 dark:md:border-gray-700 md:pl-6 w-full flex flex-col justify-between">
          <div>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-2">
              {data.loading && !data.summary ? (
                <span className="animate-pulse">Consulting Gemini AI for latest market analysis...</span>
              ) : (
                data.summary
              )}
            </p>
            
            {/* Sources Chips */}
            {!data.loading && data.sources && data.sources.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {data.sources.slice(0, 3).map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 border border-transparent hover:border-emerald-500/30 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200 group max-w-[200px]"
                    title={source.title}
                  >
                    <div className="p-0.5 rounded-full bg-gray-200 dark:bg-gray-700 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-800 transition-colors">
                       <ExternalLink size={10} className="text-gray-500 dark:text-gray-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300" />
                    </div>
                    <span className="text-[11px] font-medium text-gray-600 dark:text-gray-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 truncate">
                      {source.title}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Footer: Time & Refresh */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-800/50">
             <div className="flex items-center gap-1.5 text-[11px] text-gray-400 font-medium">
                <Clock size={11} />
                <span>Updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
             </div>
             <button 
                onClick={loadData}
                disabled={data.loading}
                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors disabled:opacity-50"
             >
                <RefreshCcw size={11} className={data.loading ? 'animate-spin' : ''} />
                Refresh Data
             </button>
          </div>
        </div>

      </div>
    </GlassCard>
  );
};