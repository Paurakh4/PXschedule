import React from 'react';
import { Routine } from '../types';
import { calculateStats, getTodayISO, isRoutineScheduledForDate } from '../utils';
import { Icons } from './Icons';
import clsx from 'clsx';

interface RoutineCardProps {
  routine: Routine;
  onToggle: (id: string) => void;
  onEdit: (routine: Routine) => void;
  onDelete: (id: string) => void;
  onPlay?: (routine: Routine) => void;
}

export const RoutineCard: React.FC<RoutineCardProps> = ({ routine, onToggle, onEdit, onDelete, onPlay }) => {
  const stats = calculateStats(routine);
  const isCompletedToday = routine.completedDates.includes(getTodayISO());
  const isScheduledToday = isRoutineScheduledForDate(routine, new Date());

  const getDayLabel = () => {
      if (routine.daysOfWeek.length === 7) return 'Every day';
      if (routine.daysOfWeek.length === 0) return 'No days';
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      if (routine.daysOfWeek.length <= 3) {
          return routine.daysOfWeek.map(d => days[d]).join(', ');
      }
      return `${routine.daysOfWeek.length} days / week`;
  };

  return (
    <div className={clsx(
        "group relative flex items-center p-3 md:p-4 rounded-2xl shadow-sm border transition-all duration-200 ease-out select-none transform",
        // Hover effects
        "hover:shadow-md hover:-translate-y-0.5",
        isCompletedToday 
            ? "bg-slate-50 border-slate-100 dark:bg-darksurface/40 dark:border-white/5" 
            : "bg-white border-slate-100 dark:bg-darksurface dark:border-white/5",
        !isScheduledToday && !isCompletedToday && "opacity-60 bg-slate-50 dark:bg-darkbase"
    )}>
      <button 
        onClick={() => onToggle(routine.id)}
        className={clsx(
            "flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 ease-out active:scale-90 z-10",
            isCompletedToday 
                ? "bg-emerald-500 text-white shadow-emerald-200 dark:shadow-none shadow-lg" 
                : isScheduledToday
                    ? "bg-slate-100 text-slate-300 hover:bg-slate-200 hover:text-slate-400 dark:bg-[#2A2A2A] dark:text-slate-500 dark:hover:bg-[#333] dark:hover:text-slate-400"
                    : "bg-slate-50 text-slate-200 dark:bg-darkbase dark:text-slate-700 cursor-not-allowed"
        )}
        disabled={!isScheduledToday && !isCompletedToday}
        aria-label={isCompletedToday ? "Mark as incomplete" : "Mark as complete"}
      >
        <div className={clsx("transition-transform duration-300", isCompletedToday && "animate-pop scale-110")}>
            {isCompletedToday ? <Icons.CheckCircle size={28} /> : <Icons.Circle size={28} />}
        </div>
      </button>

      <div className="ml-3 md:ml-4 flex-1 min-w-0 pr-20 md:pr-24">
        <div className="flex flex-col">
            <div className="flex items-center gap-2 mb-0.5">
                <h3 className={clsx(
                    "font-semibold text-base md:text-lg transition-all duration-200 truncate",
                    isCompletedToday ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-100"
                )}>
                    <span className="mr-2 text-lg md:text-xl inline-block">{routine.icon}</span>
                    {routine.title}
                </h3>
                
                {stats.currentStreak > 0 && (
                  <div className={clsx(
                      "flex-shrink-0 flex items-center space-x-1 text-orange-500 bg-orange-50 dark:bg-orange-500/10 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold border border-orange-100 dark:border-orange-500/20",
                      "animate-scale-in"
                  )}>
                      <Icons.Flame size={10} className="md:w-3 md:h-3" />
                      <span>{stats.currentStreak}</span>
                  </div>
                )}
            </div>
            <div className="flex items-center gap-2 text-xs md:text-sm text-slate-500 dark:text-slate-400">
                {!isScheduledToday && !isCompletedToday && (
                    <span className="px-1.5 py-0.5 bg-slate-200 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300 text-[10px] font-medium">Not scheduled today</span>
                )}
                <span className="truncate">{getDayLabel()}</span>
                {routine.duration && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                    <span className="flex items-center gap-1">
                      <Icons.Clock size={10} />
                      {routine.duration}m
                    </span>
                  </>
                )}
            </div>
        </div>
      </div>
      
      {/* Actions */}
      <div className="absolute right-3 flex items-center gap-1">
          {onPlay && !isCompletedToday && isScheduledToday && (
            <button 
                onClick={() => onPlay(routine)}
                className="p-2 rounded-full text-indigo-500 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500/30 transition-all duration-200 mr-1 hover:scale-110 active:scale-95"
                title="Start Timer"
            >
                <Icons.Play size={18} fill="currentColor" className="ml-0.5" />
            </button>
          )}

          <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 transform translate-x-2 md:group-hover:translate-x-0">
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    onEdit(routine);
                }}
                className="p-2 text-slate-300 hover:text-indigo-500 active:text-indigo-600 dark:text-slate-600 dark:hover:text-indigo-400 transition-all duration-200 hover:scale-110"
                aria-label="Edit"
            >
                <Icons.Edit size={16} />
            </button>
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    if(confirm('Delete this routine?')) onDelete(routine.id);
                }}
                className="p-2 text-slate-300 hover:text-red-500 active:text-red-600 dark:text-slate-600 dark:hover:text-red-400 transition-all duration-200 hover:scale-110"
                aria-label="Delete"
            >
                <Icons.Trash size={16} />
            </button>
          </div>
      </div>
    </div>
  );
};