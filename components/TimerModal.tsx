import React, { useState, useEffect, useRef } from 'react';
import { Icons } from './Icons';
import { formatTime } from '../utils';
import clsx from 'clsx';

interface TimerModalProps {
  routineTitle: string;
  initialDuration: number; // in minutes
  onClose: () => void;
  onComplete: () => void;
}

export const TimerModal: React.FC<TimerModalProps> = ({ routineTitle, initialDuration, onClose, onComplete }) => {
  // Convert minutes to seconds
  const [timeLeft, setTimeLeft] = useState(initialDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const intervalRef = useRef<number | null>(null);
  
  const totalSeconds = initialDuration * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setIsCompleted(true);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);

  const handleFinish = () => {
      onComplete();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-darksurface rounded-3xl w-full max-w-sm p-8 shadow-2xl relative flex flex-col items-center">
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2"
        >
            <Icons.Close size={24} />
        </button>

        <div className="text-center mb-8">
            <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 rounded-full text-xs font-bold uppercase tracking-wider mb-3 inline-block">Focus Mode</span>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white truncate max-w-[250px]">{routineTitle}</h2>
        </div>

        {/* Timer Display */}
        <div className="relative mb-8 flex items-center justify-center">
             {/* Progress Ring */}
             <svg className="w-64 h-64 transform -rotate-90">
                <circle
                    cx="128"
                    cy="128"
                    r="120"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-100 dark:text-white/5"
                />
                <circle
                    cx="128"
                    cy="128"
                    r="120"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 120}
                    strokeDashoffset={2 * Math.PI * 120 * (1 - progress / 100)}
                    className={clsx("transition-all duration-1000 ease-linear", isCompleted ? "text-emerald-500" : "text-indigo-600")}
                    strokeLinecap="round"
                />
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={clsx("text-5xl font-mono font-bold tabular-nums", isCompleted ? "text-emerald-500" : "text-slate-800 dark:text-white")}>
                    {formatTime(timeLeft)}
                </span>
                <span className="text-slate-400 text-sm mt-2">{isActive ? 'Focusing...' : isCompleted ? 'Great job!' : 'Ready?'}</span>
            </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 w-full">
            {!isCompleted ? (
                <>
                    <button 
                        onClick={() => {
                            setIsActive(false);
                            setTimeLeft(initialDuration * 60);
                        }}
                        className="p-4 rounded-2xl bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-darkbase dark:text-slate-400 dark:hover:bg-black/20 transition-colors"
                        aria-label="Reset"
                    >
                        <Icons.Stop size={24} fill="currentColor" />
                    </button>
                    
                    <button 
                        onClick={toggleTimer}
                        className={clsx(
                            "flex-1 py-4 rounded-2xl font-bold text-white shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2",
                            isActive ? "bg-amber-500 hover:bg-amber-600 shadow-amber-200 dark:shadow-none" : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200 dark:shadow-none"
                        )}
                    >
                        {isActive ? (
                            <>
                                <Icons.Pause size={24} fill="currentColor" />
                                <span>Pause</span>
                            </>
                        ) : (
                            <>
                                <Icons.Play size={24} fill="currentColor" />
                                <span>Start</span>
                            </>
                        )}
                    </button>
                </>
            ) : (
                 <button 
                    onClick={handleFinish}
                    className="w-full py-4 rounded-2xl font-bold text-white bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-200 dark:shadow-none transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                    <Icons.CheckCircle size={24} />
                    <span>Complete Routine</span>
                </button>
            )}
        </div>
      </div>
    </div>
  );
};