import React, { useState, useEffect, useMemo } from 'react';
import { Search, Bell, User, LayoutGrid, PlusCircle } from 'lucide-react';
// @ts-ignore: WidthProvider type definition might be missing in some versions
import { Responsive, WidthProvider } from 'react-grid-layout';
import { AssetSection, User as UserType } from './types';
import { getInitialSections, subscribeToMarketUpdates } from './services/marketDataService';
import { MarketVibe } from './components/dashboard/MarketVibe';
import { SectionCard } from './components/dashboard/SectionCard';
import { GlassCard } from './components/ui/GlassCard';
import { ThemeToggle } from './components/ui/ThemeToggle';

// Initialize the Responsive Grid
const ResponsiveGridLayout = WidthProvider(Responsive);

function App() {
  const [isDark, setIsDark] = useState(true);
  const [sections, setSections] = useState<AssetSection[]>(getInitialSections());
  const [user, setUser] = useState<UserType>({ isLoggedIn: false });
  const [mounted, setMounted] = useState(false);

  // Generate initial layout for RGL
  const initialLayouts = useMemo(() => {
    const lg = sections.map((section, index) => ({
      i: section.id,
      x: (index * 4) % 12,
      y: Math.floor(index / 3),
      w: 4,
      h: 5,
      minW: 3,
      minH: 3
    }));

    const md = sections.map((section, index) => ({
      i: section.id,
      x: (index * 6) % 12,
      y: Math.floor(index / 2),
      w: 6,
      h: 5,
      minW: 4,
      minH: 3
    }));

    const sm = sections.map((section, index) => ({
      i: section.id,
      x: 0,
      y: index,
      w: 12,
      h: 5,
      minW: 6,
      minH: 3
    }));

    return { lg, md, sm };
  }, []); // Empty dependency array for initial layout to prevent layout reset on data update

  const [layouts, setLayouts] = useState(initialLayouts);

  // Handle Theme Toggle & Mounting
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    setMounted(true);
  }, [isDark]);

  // Subscribe to real-time market updates
  useEffect(() => {
    const unsubscribe = subscribeToMarketUpdates((updater) => {
      setSections(updater);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = () => {
    setUser({ isLoggedIn: true, name: 'Alex Trader', avatar: 'https://picsum.photos/40/40' });
  };

  const handleLayoutChange = (currentLayout: any, allLayouts: any) => {
    setLayouts(allLayouts);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden text-gray-900 dark:text-gray-100">
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 -z-10 transition-colors duration-500 bg-gray-100 dark:bg-[#0a0f0d]">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-400/20 dark:bg-emerald-600/10 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-teal-400/20 dark:bg-teal-600/10 blur-[100px]" />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] rounded-full bg-cyan-400/10 dark:bg-cyan-600/5 blur-[80px]" />
      </div>

      {/* Top Floating Navbar (Thin) */}
      <div className="sticky top-4 z-50 w-full px-4 mb-4">
        <GlassCard className="!py-2 !px-4 mx-auto max-w-7xl" noPadding>
          <div className="flex items-center justify-between w-full">
            {/* Logo Section */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-500/30">
                F
              </div>
              <span className="text-2xl pt-1 tracking-wide" style={{ fontFamily: 'Against, Inter, sans-serif' }}>
                Finalytics
              </span>
            </div>

            {/* Desktop Search Bar */}
            <div className="flex-1 max-w-md mx-8 hidden md:block">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-500 transition-colors" size={16} />
                <input 
                  type="text" 
                  placeholder="Search stocks, crypto, pairs..." 
                  className="w-full bg-black/5 dark:bg-white/5 border border-transparent focus:border-emerald-500/50 rounded-full py-1.5 pl-9 pr-4 outline-none transition-all placeholder:text-gray-400 text-sm"
                />
              </div>
            </div>

            {/* Actions & Toggle */}
            <div className="flex items-center gap-4">
              <ThemeToggle isDark={isDark} toggle={() => setIsDark(!isDark)} />
              
              <div className="h-5 w-px bg-gray-300 dark:bg-gray-700 hidden sm:block" />

              {user.isLoggedIn ? (
                <div className="flex items-center gap-3">
                  <button className="relative p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-black" />
                  </button>
                  <img src={user.avatar} alt="User" className="w-8 h-8 rounded-full border-2 border-emerald-500/50 cursor-pointer" />
                </div>
              ) : (
                <button 
                  onClick={handleLogin}
                  className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-900 dark:bg-white text-white dark:text-black font-medium text-sm hover:opacity-90 transition-opacity"
                >
                  <User size={16} />
                  <span>Sign In</span>
                </button>
              )}
              
              {!user.isLoggedIn && (
                <button onClick={handleLogin} className="sm:hidden p-1.5">
                  <User size={20} />
                </button>
              )}
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 pt-2 pb-32 max-w-7xl">
        
        {/* Market Vibe Section */}
        <section className="mb-8 animate-fade-in-up">
          <MarketVibe />
        </section>

        {/* Dashboard Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
             <LayoutGrid size={18} />
             <span className="font-medium">Your Dashboard</span>
          </div>
          <button className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline">
            <PlusCircle size={16} />
            Add Section
          </button>
        </div>

        {/* Responsive Grid Layout */}
        {mounted && (
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
            cols={{ lg: 12, md: 12, sm: 12, xs: 1, xxs: 1 }}
            rowHeight={80}
            draggableHandle=".grid-drag-handle"
            onLayoutChange={handleLayoutChange}
            margin={[24, 24]}
            containerPadding={[0, 0]}
            isResizable={true}
            isDraggable={true}
            compactType="vertical"
            preventCollision={false}
          >
            {sections.map((section) => (
              <div key={section.id}>
                <SectionCard section={section} />
              </div>
            ))}
          </ResponsiveGridLayout>
        )}

      </main>
      
      {/* Mobile Search Pill */}
      <div className="md:hidden fixed bottom-6 left-4 right-4 z-40">
        <GlassCard className="flex items-center shadow-xl shadow-black/20 !rounded-full !py-3 !px-5" noPadding>
           <Search className="text-gray-400 mr-3" size={20} />
           <input 
              type="text" 
              placeholder="Search markets..." 
              className="flex-1 bg-transparent border-none outline-none text-base placeholder:text-gray-500"
            />
        </GlassCard>
      </div>

    </div>
  );
}

export default App;