import React, { forwardRef } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { AssetSection } from '../../types';
import { AssetRow } from './AssetRow';
import { GripVertical, MoreHorizontal, Plus } from 'lucide-react';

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
      </GlassCard>
    </div>
  );
});

SectionCard.displayName = 'SectionCard';