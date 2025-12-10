import React, { useState } from 'react';
import { generateRoutinePlan } from '../services/gemini';
import { Routine, AIPlanResponse } from '../types';
import { Icons } from '../components/Icons';
import { generateId } from '../utils';
import clsx from 'clsx';

interface AIPlannerProps {
  onAddRoutines: (routines: Routine[]) => void;
  onClose: () => void;
  mode?: 'full' | 'embedded';
}

export const AIPlanner: React.FC<AIPlannerProps> = ({ onAddRoutines, onClose, mode = 'full' }) => {
  const [goal, setGoal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<AIPlanResponse | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setIsLoading(true);
    setError('');
    try {
      const result = await generateRoutinePlan(goal);
      setPlan(result);
    } catch (err) {
      setError("Unable to generate plan. Please check your API key or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (!plan) return;
    const newRoutines: Routine[] = plan.routines.map(r => ({
      id: generateId(),
      title: r.title,
      description: r.description,
      frequency: r.frequency,
      daysOfWeek: r.daysOfWeek ?? [0,1,2,3,4,5,6], 
      timeOfDay: r.timeOfDay ?? 'anytime',
      duration: r.duration,
      category: r.category,
      icon: r.icon,
      createdAt: new Date().toISOString(),
      completedDates: [],
      archived: false
    }));
    onAddRoutines(newRoutines);
    onClose();
  };

  const content = (
      <div className={clsx("overflow-y-auto custom-scrollbar", mode === 'full' ? "p-5 md:p-8" : "p-1")}>
        {!plan ? (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className={clsx("block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2", mode === 'embedded' && "sr-only")}>
                  {mode === 'embedded' ? 'Goal' : 'What is your main goal?'}
              </label>
              <textarea
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={mode === 'embedded' ? "Describe your goal (e.g. 'Improve sleep quality')..." : "e.g., I want to learn basic Python programming in one month..."}
                className={clsx(
                    "w-full p-4 rounded-xl border focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-sm md:text-base transition-shadow duration-200",
                    "bg-slate-50 border-slate-200 text-slate-700 dark:bg-darkbase dark:border-white/10 dark:text-slate-200",
                    mode === 'embedded' ? "h-32" : "h-32 md:h-40"
                )}
              />
            </div>
            
            {error && (
              <div className="p-4 bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 rounded-xl text-sm animate-fade-in">
                {error}
              </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isLoading || !goal}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 text-white rounded-xl font-semibold transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Thinking...</span>
                </>
              ) : (
                <>
                    <Icons.MagicWand size={20} />
                    <span>Generate Plan</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-indigo-50 dark:bg-indigo-500/10 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 animate-slide-up">
                <h3 className="text-indigo-900 dark:text-indigo-300 font-semibold mb-2 flex items-center gap-2 text-sm md:text-base">
                    <Icons.Target size={18} />
                    Strategy Advice
                </h3>
                <p className="text-indigo-800 dark:text-indigo-200 text-sm leading-relaxed italic">"{plan.advice}"</p>
            </div>

            <div>
                <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4 text-sm md:text-base animate-slide-up delay-100 opacity-0-start fill-mode-both">Suggested Routines</h3>
                <div className="space-y-3">
                    {plan.routines.map((r, i) => (
                        <div key={i} 
                            className="flex items-center p-3 bg-slate-50 dark:bg-darkbase rounded-xl border border-slate-100 dark:border-white/5 animate-slide-up opacity-0-start fill-mode-both"
                            style={{ animationDelay: `${100 + (i * 50)}ms` }}
                        >
                            <span className="text-2xl mr-3">{r.icon}</span>
                            <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-slate-900 dark:text-white truncate">{r.title}</h4>
                                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="capitalize bg-white dark:bg-darksurface px-1.5 py-0.5 rounded border dark:border-white/10">{r.timeOfDay}</span>
                                  {r.daysOfWeek.length === 7 ? (
                                    <span>Every day</span>
                                  ) : (
                                    <span>{r.daysOfWeek.length} days/wk</span>
                                  )}
                                  {r.duration && <span>• {r.duration}m</span>}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex flex-col-reverse md:flex-row gap-3 pt-2 animate-slide-up delay-300 opacity-0-start fill-mode-both">
                <button 
                    onClick={() => setPlan(null)}
                    className="flex-1 py-3 text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-50 dark:hover:bg-darkbase rounded-xl transition-colors duration-200 text-sm md:text-base active:scale-95"
                >
                    Try Again
                </button>
                <button
                    onClick={handleApply}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-emerald-200 dark:shadow-none transition-all duration-200 text-sm md:text-base active:scale-95"
                >
                    Accept Plan
                </button>
            </div>
          </div>
        )}
      </div>
  );

  if (mode === 'embedded') {
      return content;
  }

  return (
    <div className="bg-white dark:bg-darksurface rounded-3xl shadow-xl overflow-hidden max-w-2xl mx-auto border border-indigo-50 dark:border-white/5 flex flex-col max-h-[90vh] animate-scale-in">
      <div className="bg-indigo-600 p-6 md:p-8 text-white flex-shrink-0">
        <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-lg">
                <Icons.MagicWand size={24} className="text-yellow-300" />
            </div>
            <h2 className="text-xl md:text-2xl font-bold">AI Routine Planner</h2>
        </div>
        <p className="text-indigo-100 text-sm md:text-base">Describe your goal (e.g., "Prepare for a marathon") and let AI build your schedule.</p>
      </div>

      {content}
    </div>
  );
};