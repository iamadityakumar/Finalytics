import React, { forwardRef, useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { AssetSection } from '../../types';
import { AssetRow } from './AssetRow';
import { GripVertical, MoreHorizontal, Plus, Clock } from 'lucide-react';

const MarketStatusTimer = () => {
  const [status, setStatus] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const updateStatus = () => {
      const now = new Date();
      // Convert to EST
      const estTime = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
      const day = estTime.getDay(); // 0 = Sun, 6 = Sat
      const hour = estTime.getHours();
      const minute = estTime.getMinutes();

      // Market Hours: Mon-Fri, 9:30 AM - 4:00 PM EST
      const isWeekend = day === 0 || day === 6;
      const marketOpenTime = 9 * 60 + 30; // 9:30 AM in minutes
      const marketCloseTime = 16 * 60;    // 4:00 PM in minutes
      const currentMinutes = hour * 60 + minute;

      let isMarketOpen = !isWeekend && currentMinutes >= marketOpenTime && currentMinutes < marketCloseTime;
      setIsOpen(isMarketOpen);

      if (isMarketOpen) {
        setStatus('Market Open');
      } else {
        // Calculate time until next open
        let nextOpen = new Date(estTime);
        nextOpen.setHours(9, 30, 0, 0);

        if (currentMinutes >= marketCloseTime || (isWeekend && day !== 0)) {
          // It's after close today, or it's Saturday -> Next open is tomorrow (or Mon)
          nextOpen.setDate(nextOpen.getDate() + 1);
        }

        // If now Sunday, next open is Monday (already set if logic above fell through, but verify)
        // If Friday after close, +1 is Sat (closed), +2 Sun (Closed), +3 Mon
        // Logic simplifier: Loop until we find a weekday at 9:30 future
        while (nextOpen <= estTime || nextOpen.getDay() === 0 || nextOpen.getDay() === 6) {
          nextOpen.setDate(nextOpen.getDate() + 1);
          nextOpen.setHours(9, 30, 0, 0);
        }

        const diff = nextOpen.getTime() - estTime.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setStatus(`Opens in ${hours}h ${minutes}m ${seconds}s`);
      }
    };

    const timer = setInterval(updateStatus, 1000);
    updateStatus();
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ml-2 
            ${isOpen ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400'}`}>
      <Clock size={12} />
      <span>{status}</span>
    </div>
  );
}

interface SectionCardProps extends React.HTMLAttributes<HTMLDivElement> {
  section: AssetSection;
  // Props injected by react-grid-layout
  isDragging?: boolean;
  isResizing?: boolean;
}

// RGL requires forwarding refs to the underlying DOM element
export const SectionCard = forwardRef<HTMLDivElement, SectionCardProps>(({
  section,
  style,
  className,
  onMouseDown,
  onMouseUp,
  onTouchEnd,
  children, // RGL passes the resize handle as children
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      style={style}
      className={className}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onTouchEnd={onTouchEnd}
      {...props}
    >
      <GlassCard className="h-full flex flex-col !p-0 select-none group w-full">

        {/* Header */}
        <div className="p-4 pb-2 flex items-center justify-between border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            {/* Drag Handle - Must have class 'grid-drag-handle' as defined in App.tsx */}
            <div
              className="grid-drag-handle cursor-grab active:cursor-grabbing p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-gray-400"
            >
              <GripVertical size={16} />
            </div>
            <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-100 whitespace-nowrap overflow-hidden text-ellipsis">
              {section.title}
            </h3>
            {section.type === 'stocks_us' && <MarketStatusTimer />}
          </div>
          <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-gray-400 transition-colors">
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* Asset List - Scrollable within the card */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
          {section.assets.map((asset) => (
            <AssetRow key={asset.id} asset={asset} />
          ))}

          {/* Add Asset Button */}
          <button className="w-full py-4 flex items-center justify-center gap-2 text-sm font-medium text-gray-500 hover:text-emerald-500 dark:text-gray-400 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all duration-200">
            <Plus size={16} />
            <span>Add Asset</span>
          </button>
        </div>

        {/* The Resize Handle (Visual only, RGL handles logic via children prop) */}
        {children}
      </GlassCard >
    </div >
  );
});

SectionCard.displayName = 'SectionCard';