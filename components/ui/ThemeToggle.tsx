import React from 'react';
import { motion } from 'framer-motion';

interface ThemeToggleProps {
  isDark: boolean;
  toggle: () => void;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ isDark, toggle }) => {
  return (
    <button
      onClick={toggle}
      className={`relative w-16 h-8 rounded-full p-1 transition-colors duration-500 overflow-hidden shadow-inner ${
        isDark ? 'bg-[#0f172a]' : 'bg-[#60a5fa]'
      }`}
      aria-label="Toggle Theme"
    >
      {/* Background Decor - Clouds (Light Mode) */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        initial={false}
        animate={{ opacity: isDark ? 0 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-4 left-8 w-4 h-4 bg-white rounded-full opacity-40 blur-[1px]" />
        <div className="absolute top-2 left-10 w-3 h-3 bg-white rounded-full opacity-60" />
        <div className="absolute top-5 left-2 w-3 h-3 bg-white rounded-full opacity-30" />
      </motion.div>

      {/* Background Decor - Stars (Dark Mode) */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-2 left-3 w-0.5 h-0.5 bg-white rounded-full" />
        <div className="absolute top-5 left-5 w-1 h-1 bg-white rounded-full opacity-80" />
        <div className="absolute top-2 left-8 w-0.5 h-0.5 bg-white rounded-full opacity-60" />
        <div className="absolute bottom-2 left-4 w-0.5 h-0.5 bg-white rounded-full opacity-70" />
      </motion.div>

      {/* Sliding Knob (Sun/Moon) */}
      <motion.div
        className="w-6 h-6 rounded-full shadow-md relative z-10"
        initial={false}
        animate={{
          x: isDark ? 32 : 0,
          backgroundColor: isDark ? '#f1f5f9' : '#fcd34d', // Slate-100 (Moon) vs Amber-300 (Sun)
        }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {/* Moon Craters (Only visible in Dark Mode) */}
        <motion.div
           className="absolute inset-0"
           initial={false}
           animate={{ opacity: isDark ? 1 : 0 }}
        >
           <div className="absolute top-1 left-2 w-1.5 h-1.5 bg-slate-300 rounded-full opacity-50" />
           <div className="absolute bottom-2 right-1 w-1 h-1 bg-slate-300 rounded-full opacity-50" />
           <div className="absolute top-2 right-2 w-0.5 h-0.5 bg-slate-300 rounded-full opacity-50" />
        </motion.div>
      </motion.div>
    </button>
  );
};