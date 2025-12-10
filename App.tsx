import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Icons } from './components/Icons';
import { RoutineCard } from './components/RoutineCard';
import { TimerModal } from './components/TimerModal';
import { AIPlanner } from './features/AIPlanner';
import { Routine, ViewState, TimeOfDay } from './types';
import { generateId, getTodayISO, getWeeklyProgress, calculateStats } from './utils';
import clsx from 'clsx';

function App() {
  // State
  const [routines, setRoutines] = useState<Routine[]>(() => {
    const saved = localStorage.getItem('routines');
    // Migration for old data: ensure daysOfWeek and timeOfDay exist
    if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((r: any) => ({
            ...r,
            daysOfWeek: r.daysOfWeek || [0,1,2,3,4,5,6], // Default to daily
            timeOfDay: r.timeOfDay || 'anytime'
        }));
    }
    return [];
  });
  
  const [view, setView] = useState<ViewState>('dashboard');
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isRoutineModalOpen, setIsRoutineModalOpen] = useState(false);
  
  // Timer State
  const [activeTimerRoutine, setActiveTimerRoutine] = useState<Routine | null>(null);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    if (localStorage.getItem('theme') === 'dark') return true;
    if (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [routineToEditId, setRoutineToEditId] = useState<string | null>(null);
  
  // Tab state within the "New" modal
  const [addModalTab, setAddModalTab] = useState<'manual' | 'ai'>('manual');

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDays, setFormDays] = useState<number[]>([0,1,2,3,4,5,6]); // Default all days
  const [formTime, setFormTime] = useState<TimeOfDay>('anytime');
  const [formDuration, setFormDuration] = useState<number | ''>('');
  const [formIcon, setFormIcon] = useState('📌');

  // Persistence
  useEffect(() => {
    localStorage.setItem('routines', JSON.stringify(routines));
  }, [routines]);

  // Handlers
  const toggleRoutine = (id: string) => {
    setRoutines(prev => prev.map(r => {
      if (r.id !== id) return r;
      const today = getTodayISO();
      const isCompleted = r.completedDates.includes(today);
      const newDates = isCompleted 
        ? r.completedDates.filter(d => d !== today)
        : [...r.completedDates, today];
      return { ...r, completedDates: newDates };
    }));
  };

  const deleteRoutine = (id: string) => {
    setRoutines(prev => prev.filter(r => r.id !== id));
  };

  const openCreateModal = () => {
      setModalMode('create');
      setFormTitle('');
      setFormDays([0,1,2,3,4,5,6]);
      setFormTime('anytime');
      setFormDuration('');
      setAddModalTab('manual');
      setIsRoutineModalOpen(true);
  };

  const openEditModal = (routine: Routine) => {
      setModalMode('edit');
      setRoutineToEditId(routine.id);
      setFormTitle(routine.title);
      setFormDays(routine.daysOfWeek);
      setFormTime(routine.timeOfDay);
      setFormDuration(routine.duration || '');
      setFormIcon(routine.icon);
      setAddModalTab('manual');
      setIsRoutineModalOpen(true);
  };

  const handleSaveRoutine = () => {
    if (!formTitle.trim()) return;

    if (modalMode === 'create') {
        const newRoutine: Routine = {
            id: generateId(),
            title: formTitle,
            frequency: 'daily',
            daysOfWeek: formDays,
            timeOfDay: formTime,
            duration: typeof formDuration === 'number' ? formDuration : undefined,
            category: 'General',
            icon: formIcon,
            completedDates: [],
            createdAt: new Date().toISOString(),
            archived: false
        };
        setRoutines([...routines, newRoutine]);
    } else {
        setRoutines(prev => prev.map(r => {
            if (r.id !== routineToEditId) return r;
            return {
                ...r,
                title: formTitle,
                daysOfWeek: formDays,
                timeOfDay: formTime,
                duration: typeof formDuration === 'number' ? formDuration : undefined,
            };
        }));
    }
    setIsRoutineModalOpen(false);
  };

  const toggleDay = (dayIndex: number) => {
      setFormDays(prev => {
          if (prev.includes(dayIndex)) {
              return prev.filter(d => d !== dayIndex);
          } else {
              return [...prev, dayIndex].sort();
          }
      });
  };

  const handleTimerComplete = () => {
      if (activeTimerRoutine) {
          // Mark as complete if not already
          const today = getTodayISO();
          if (!activeTimerRoutine.completedDates.includes(today)) {
              toggleRoutine(activeTimerRoutine.id);
          }
          setActiveTimerRoutine(null);
      }
  };

  // Computed Data
  const activeRoutines = routines.filter(r => !r.archived);
  const completionRate = activeRoutines.length > 0 
    ? Math.round((activeRoutines.filter(r => r.completedDates.includes(getTodayISO())).length / activeRoutines.length) * 100)
    : 0;
  
  const weeklyData = getWeeklyProgress(activeRoutines);

  // Group routines by Time of Day
  const groupedRoutines = {
      morning: activeRoutines.filter(r => r.timeOfDay === 'morning'),
      afternoon: activeRoutines.filter(r => r.timeOfDay === 'afternoon'),
      evening: activeRoutines.filter(r => r.timeOfDay === 'evening'),
      anytime: activeRoutines.filter(r => r.timeOfDay === 'anytime'),
  };

  const timeSections: {key: TimeOfDay, label: string, icon: React.ReactNode, color: string, darkColor: string}[] = [
      { key: 'morning', label: 'Morning', icon: <Icons.Sun size={20} />, color: 'text-orange-500 bg-orange-50', darkColor: 'dark:text-orange-300 dark:bg-orange-500/20' },
      { key: 'afternoon', label: 'Afternoon', icon: <Icons.Sun size={20} />, color: 'text-yellow-600 bg-yellow-50', darkColor: 'dark:text-yellow-300 dark:bg-yellow-500/20' },
      { key: 'evening', label: 'Evening', icon: <Icons.Moon size={20} />, color: 'text-indigo-500 bg-indigo-50', darkColor: 'dark:text-indigo-300 dark:bg-indigo-500/20' },
      { key: 'anytime', label: 'Anytime', icon: <Icons.Clock size={20} />, color: 'text-slate-500 bg-slate-50', darkColor: 'dark:text-slate-300 dark:bg-slate-700' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-darkbase flex flex-col md:flex-row text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300 ease-in-out">
      
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:flex w-20 lg:w-64 bg-white dark:bg-darksurface border-r border-slate-200 dark:border-white/5 flex-col h-screen sticky top-0 z-20 transition-colors duration-300">
        <div className="p-6 flex items-center gap-3">
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">PXschedule</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem 
            icon={<Icons.Dashboard size={20} />} 
            label="Dashboard" 
            isActive={view === 'dashboard'} 
            onClick={() => setView('dashboard')} 
          />
          <NavItem 
            icon={<Icons.Chart size={20} />} 
            label="Analytics" 
            isActive={view === 'analytics'} 
            onClick={() => setView('analytics')} 
          />
        </nav>

        <div className="p-4 space-y-4">
           {/* Dark Mode Toggle */}
           <button 
              onClick={() => setDarkMode(!darkMode)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#252525] hover:bg-slate-100 dark:hover:bg-[#333] transition-all duration-200 active:scale-95 text-slate-600 dark:text-slate-300"
            >
              <div className="flex items-center gap-2">
                {darkMode ? <Icons.Moon size={18} /> : <Icons.Sun size={18} />}
                <span className="text-sm font-medium hidden lg:inline">{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
              </div>
              <div className={clsx("w-8 h-4 rounded-full relative transition-colors hidden lg:block", darkMode ? "bg-indigo-600" : "bg-slate-300")}>
                  <div className={clsx("absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all duration-300", darkMode ? "left-[18px]" : "left-[2px]")} />
              </div>
           </button>

           <div className="bg-indigo-600 rounded-2xl p-4 text-white shadow-lg transform transition-all hover:scale-[1.02] cursor-default duration-200">
              <p className="text-xs font-medium text-indigo-100 uppercase mb-1">Weekly Goal</p>
              <div className="flex justify-between items-end">
                  <span className="text-2xl font-bold">85%</span>
                  <Icons.Trophy className="text-yellow-300 animate-pop delay-500" size={24} />
              </div>
              <div className="mt-2 w-full bg-black/20 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-white/90 h-1.5 rounded-full transition-all duration-1000 ease-out" style={{ width: '85%' }}></div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full overflow-y-auto pb-32 md:pb-8">
        
        {/* Header */}
        <header className="flex flex-col gap-4 mb-6 md:mb-8 md:flex-row md:items-center md:justify-between animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 key={view} className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white animate-slide-up">
                {view === 'dashboard' && 'Good Morning!'}
                {view === 'analytics' && 'Your Progress'}
              </h1>
              <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-1 animate-slide-up delay-100 opacity-0-start fill-mode-both">
                {view === 'dashboard' && `You have completed ${completionRate}% of your habits today.`}
                {view === 'analytics' && 'Visualize your consistency over time.'}
              </p>
            </div>
            {/* Mobile Dark Toggle */}
            <button onClick={() => setDarkMode(!darkMode)} className="md:hidden p-2 text-slate-500 dark:text-slate-300">
                {darkMode ? <Icons.Moon /> : <Icons.Sun />}
            </button>
          </div>

          <div className="flex gap-2 md:gap-3 animate-slide-up delay-200 opacity-0-start fill-mode-both">
            <button 
                onClick={() => setIsAIModalOpen(true)}
                className="hidden md:flex flex-1 md:flex-none items-center justify-center gap-2 px-4 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-medium hover:bg-indigo-100 transition-all duration-200 hover:scale-105 active:scale-95 border border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/20 dark:hover:bg-indigo-500/20 text-sm md:text-base"
            >
                <Icons.MagicWand size={18} />
                <span>AI Planner</span>
            </button>
            <button 
                onClick={openCreateModal}
                className="hidden md:flex flex-1 md:flex-none items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-indigo-200 dark:shadow-none text-sm md:text-base"
            >
                <Icons.Plus size={18} />
                <span>New Routine</span>
            </button>
          </div>
        </header>

        {/* Views */}
        {view === 'dashboard' && (
            <div key="dashboard" className="space-y-8 animate-fade-in">
                {/* Stats Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                    <StatCard 
                        label="Daily Streak" 
                        value={activeRoutines.reduce((acc, r) => Math.max(acc, calculateStats(r).currentStreak), 0).toString()} 
                        icon={<Icons.Flame className="text-orange-500" />} 
                        delay="delay-100"
                    />
                    <StatCard 
                        label="Active Habits" 
                        value={activeRoutines.length.toString()} 
                        icon={<Icons.Target className="text-blue-500" />} 
                        delay="delay-150"
                    />
                    <StatCard 
                        label="Completion" 
                        value={`${completionRate}%`} 
                        icon={<Icons.CheckCircle className="text-emerald-500" />} 
                        delay="delay-200"
                    />
                     <StatCard 
                        label="Total Done" 
                        value={activeRoutines.reduce((acc, r) => acc + r.completedDates.length, 0).toString()} 
                        icon={<Icons.Trophy className="text-yellow-500" />} 
                        delay="delay-300"
                    />
                </div>

                {/* Routine List Grouped by Time */}
                {activeRoutines.length === 0 ? (
                    <div className="text-center py-12 md:py-20 bg-white dark:bg-darksurface rounded-3xl border border-slate-100 dark:border-white/5 border-dashed mx-2 md:mx-0 animate-scale-in">
                        <div className="inline-flex p-4 bg-slate-50 dark:bg-darkbase rounded-full mb-4">
                            <Icons.Calendar className="text-slate-300 dark:text-slate-500" size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No routines yet</h3>
                        <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto px-4 text-sm md:text-base">Get started by adding a new manual routine or use our AI planner to generate a schedule.</p>
                        <button onClick={openCreateModal} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Add your first routine</button>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {timeSections.map((section, index) => {
                            const sectionRoutines = groupedRoutines[section.key];
                            if (sectionRoutines.length === 0) return null;

                            return (
                                <div 
                                    key={section.key} 
                                    className="opacity-0-start animate-slide-up fill-mode-both"
                                    style={{ animationDelay: `${(index + 1) * 75}ms` }}
                                >
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className={clsx("p-1.5 rounded-lg", section.color, section.darkColor)}>
                                            {section.icon}
                                        </div>
                                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">{section.label}</h2>
                                        <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 px-2 py-0.5 rounded-full">
                                            {sectionRoutines.length}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4">
                                        {sectionRoutines.map((routine, rIndex) => (
                                            <div key={routine.id} className="opacity-0-start animate-scale-in fill-mode-both" style={{ animationDelay: `${((index + 1) * 75) + (rIndex * 50)}ms` }}>
                                                <RoutineCard 
                                                    routine={routine} 
                                                    onToggle={toggleRoutine} 
                                                    onDelete={deleteRoutine}
                                                    onEdit={openEditModal}
                                                    onPlay={(r) => setActiveTimerRoutine(r)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        )}

        {view === 'analytics' && (
            <div key="analytics" className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 animate-fade-in">
                <div className="bg-white dark:bg-darksurface p-4 md:p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-white/5 animate-slide-up delay-100 opacity-0-start fill-mode-both">
                    <h3 className="text-lg font-semibold mb-6 dark:text-white">Weekly Completion</h3>
                    <div className="h-56 md:h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={weeklyData}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: darkMode ? '#94a3b8' : '#64748b', fontSize: 12}} />
                                <Tooltip 
                                    cursor={{fill: darkMode ? '#1e293b' : '#f1f5f9', radius: 8}}
                                    contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: darkMode ? '#1e1e1e' : '#fff', color: darkMode ? '#fff' : '#000', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="completed" radius={[6, 6, 6, 6]} animationDuration={1000} animationBegin={200}>
                                    {weeklyData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.completed >= entry.total ? '#10b981' : '#6366f1'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-darksurface p-4 md:p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-white/5 animate-slide-up delay-200 opacity-0-start fill-mode-both">
                    <h3 className="text-lg font-semibold mb-4 dark:text-white">Top Performers</h3>
                    <div className="space-y-3">
                        {[...activeRoutines]
                            .sort((a, b) => calculateStats(b).currentStreak - calculateStats(a).currentStreak)
                            .slice(0, 5)
                            .map((r, i) => {
                                const stats = calculateStats(r);
                                return (
                                    <div key={r.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-darkbase rounded-xl transition-transform duration-200 hover:scale-[1.01]">
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-bold text-slate-400 dark:text-slate-500">#{i + 1}</span>
                                            <span className="text-xl">{r.icon}</span>
                                            <div className="flex flex-col">
                                                <span className="font-medium text-slate-700 dark:text-slate-200 truncate max-w-[120px] sm:max-w-none">{r.title}</span>
                                                <span className="text-[10px] text-slate-400 dark:text-slate-500 capitalize">{r.timeOfDay}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Icons.Flame size={16} className="text-orange-500" />
                                            <span className="font-bold text-slate-800 dark:text-white text-sm md:text-base">{stats.currentStreak} days</span>
                                        </div>
                                    </div>
                                )
                            })
                        }
                         {activeRoutines.length === 0 && <p className="text-slate-400 text-center py-8">Not enough data yet.</p>}
                    </div>
                </div>
            </div>
        )}
      </main>

      {/* Floating Custom Shape Bottom Navigation (Mobile Only) */}
      <div className="md:hidden fixed bottom-6 inset-x-0 flex justify-center z-50 pointer-events-none animate-slide-up delay-500">
        <div className="relative w-[280px] h-[60px] pointer-events-auto filter drop-shadow-xl">
            {/* SVG Background Shape */}
            <svg 
                viewBox="0 0 320 70" 
                className="absolute inset-0 w-full h-full text-[#5634D2] dark:text-[#4f46e5] transition-colors"
                fill="currentColor"
                preserveAspectRatio="none"
            >
                <path d="M 0 24 C 0 8 8 0 24 0 L 102 0 C 112 0 120 2 124 10 C 130 22 138 42 160 42 C 182 42 190 22 196 10 C 200 2 208 0 218 0 L 296 0 C 312 0 320 8 320 24 L 320 46 C 320 62 312 70 296 70 L 24 70 C 8 70 0 62 0 46 Z" />
            </svg>

            {/* Navigation Items Container */}
            <div className="absolute inset-0 flex justify-between items-center px-10 pb-2">
                <button 
                    onClick={() => setView('dashboard')}
                    className={clsx(
                        "flex flex-col items-center justify-center p-2 transition-all duration-200 active:scale-90",
                        view === 'dashboard' ? "text-white scale-110" : "text-white/50 hover:text-white/80"
                    )}
                >
                    <Icons.Calendar size={22} strokeWidth={2.5} />
                </button>
                
                <button 
                    onClick={() => setView('analytics')}
                    className={clsx(
                        "flex flex-col items-center justify-center p-2 transition-all duration-200 active:scale-90",
                        view === 'analytics' ? "text-white scale-110" : "text-white/50 hover:text-white/80"
                    )}
                >
                    <Icons.Chart size={22} strokeWidth={2.5} />
                </button>
            </div>

            {/* Floating Action Button */}
            <button 
                onClick={openCreateModal}
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[25%] w-12 h-12 bg-[#FF66C4] rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 active:scale-90 transition-transform duration-200"
            >
                <Icons.Plus size={24} strokeWidth={3} />
            </button>
        </div>
      </div>

      {/* Timer Modal */}
      {activeTimerRoutine && (
          <TimerModal 
            routineTitle={activeTimerRoutine.title}
            initialDuration={activeTimerRoutine.duration || 15}
            onClose={() => setActiveTimerRoutine(null)}
            onComplete={handleTimerComplete}
          />
      )}

      {/* AI Planner Modal Overlay (Desktop Legacy) */}
      {isAIModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
           <div className="w-full max-w-2xl relative animate-scale-in">
                <button 
                    onClick={() => setIsAIModalOpen(false)}
                    className="absolute -top-12 right-0 md:-right-10 text-white hover:text-slate-200 p-2 transition-transform duration-200 hover:rotate-90"
                >
                    <Icons.Close size={32} />
                </button>
                <AIPlanner 
                    onAddRoutines={(newRoutines) => setRoutines([...routines, ...newRoutines])} 
                    onClose={() => setIsAIModalOpen(false)}
                />
           </div>
        </div>
      )}

      {/* Add/Edit Routine Modal */}
      {isRoutineModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white dark:bg-darksurface rounded-3xl w-full max-w-md p-6 shadow-2xl relative animate-scale-in">
                 <button 
                    onClick={() => setIsRoutineModalOpen(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 transition-transform duration-200 hover:rotate-90"
                >
                    <Icons.Close size={24} />
                </button>
                <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-4">
                    {modalMode === 'edit' ? 'Edit Routine' : 'Create Routine'}
                </h2>
                
                {modalMode === 'create' && (
                    <div className="flex p-1 bg-slate-100 dark:bg-darkbase rounded-xl mb-6">
                    <button 
                        className={clsx("flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200", addModalTab === 'manual' ? "bg-white dark:bg-[#333] shadow-sm text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400")}
                        onClick={() => setAddModalTab('manual')}
                    >Manual</button>
                    <button 
                        className={clsx("flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200", addModalTab === 'ai' ? "bg-white dark:bg-[#333] shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400")}
                        onClick={() => setAddModalTab('ai')}
                    >With AI</button>
                    </div>
                )}

                {addModalTab === 'manual' ? (
                  <div className="space-y-4 animate-fade-in">
                      {/* Title Input */}
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                          <input 
                              type="text" 
                              className="w-full p-3 bg-slate-50 dark:bg-darkbase border border-slate-200 dark:border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white transition-shadow duration-200"
                              placeholder="e.g. Read 10 pages"
                              value={formTitle}
                              onChange={e => setFormTitle(e.target.value)}
                              autoFocus={modalMode === 'create'}
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          {/* Duration Input */}
                          <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Duration (min)</label>
                                <input 
                                    type="number" 
                                    min="1"
                                    className="w-full p-3 bg-slate-50 dark:bg-darkbase border border-slate-200 dark:border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white transition-shadow duration-200"
                                    placeholder="Optional"
                                    value={formDuration}
                                    onChange={e => setFormDuration(e.target.value ? parseInt(e.target.value) : '')}
                                />
                          </div>
                      </div>

                      {/* Time of Day Selection */}
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time of Day</label>
                          <div className="grid grid-cols-4 gap-2">
                             {(['morning', 'afternoon', 'evening', 'anytime'] as TimeOfDay[]).map(t => (
                                 <button
                                    key={t}
                                    onClick={() => setFormTime(t)}
                                    className={clsx(
                                        "flex flex-col items-center justify-center p-2 rounded-xl border transition-all duration-200 active:scale-95",
                                        formTime === t 
                                            ? "bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/20 dark:border-indigo-500/30 dark:text-indigo-300" 
                                            : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-darkbase dark:border-white/10 dark:text-slate-400 dark:hover:bg-[#252525]"
                                    )}
                                 >
                                     <span className="mb-1">
                                        {t === 'morning' && <Icons.Sun size={18} />}
                                        {t === 'afternoon' && <Icons.Sun size={18} className="opacity-70" />}
                                        {t === 'evening' && <Icons.Moon size={18} />}
                                        {t === 'anytime' && <Icons.Clock size={18} />}
                                     </span>
                                     <span className="text-[10px] font-medium capitalize">{t}</span>
                                 </button>
                             ))}
                          </div>
                      </div>

                      {/* Days of Week Selection */}
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Frequency</label>
                          <div className="flex justify-between gap-1 p-1 bg-slate-50 dark:bg-darkbase rounded-xl border border-slate-100 dark:border-white/10">
                              {['S','M','T','W','T','F','S'].map((day, idx) => (
                                  <button
                                      key={idx}
                                      onClick={() => toggleDay(idx)}
                                      className={clsx(
                                          "w-10 h-10 rounded-lg text-sm font-bold transition-all duration-200 active:scale-90",
                                          formDays.includes(idx)
                                              ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none"
                                              : "text-slate-400 hover:bg-slate-200 dark:hover:bg-white/5 hover:text-slate-600 dark:hover:text-slate-300"
                                      )}
                                  >
                                      {day}
                                  </button>
                              ))}
                          </div>
                          <p className="text-xs text-slate-400 mt-2 text-right">
                              {formDays.length === 7 ? 'Every day' : formDays.length === 0 ? 'No days selected' : `${formDays.length} days per week`}
                          </p>
                      </div>

                      <button 
                          onClick={handleSaveRoutine}
                          disabled={!formTitle || formDays.length === 0}
                          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-semibold mt-4 shadow-lg shadow-indigo-200 dark:shadow-none transition-all duration-200 active:scale-95"
                      >
                          {modalMode === 'edit' ? 'Save Changes' : 'Create Routine'}
                      </button>
                  </div>
                ) : (
                  <AIPlanner 
                    mode="embedded"
                    onAddRoutines={(newRoutines) => {
                      setRoutines([...routines, ...newRoutines]);
                      setIsRoutineModalOpen(false);
                    }}
                    onClose={() => setIsRoutineModalOpen(false)}
                  />
                )}
            </div>
          </div>
      )}
    </div>
  );
}

// Subcomponents for App Layout
const NavItem = ({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className={clsx(
            "flex items-center gap-3 w-full px-4 py-3 rounded-xl font-medium transition-all duration-200 mb-1 active:scale-95",
            isActive ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-black/20 dark:hover:text-slate-200"
        )}
    >
        {icon}
        <span className="hidden lg:inline">{label}</span>
    </button>
);

const StatCard = ({ label, value, icon, delay = '' }: { label: string, value: string, icon: React.ReactNode, delay?: string }) => (
    <div className={clsx("bg-white dark:bg-darksurface p-3 md:p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-white/5 flex flex-col justify-between h-24 md:h-28 animate-slide-up opacity-0-start fill-mode-both hover:-translate-y-1 transition-transform duration-200 ease-out", delay)}>
        <div className="flex justify-between items-start">
            <span className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-medium truncate">{label}</span>
            <div className="p-1.5 md:p-2 bg-slate-50 dark:bg-darkbase rounded-lg scale-90 md:scale-100 origin-top-right">{icon}</div>
        </div>
        <span className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white">{value}</span>
    </div>
);

export default App;