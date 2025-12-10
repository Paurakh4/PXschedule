
import { format, subDays, isSameDay, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, getDay, isAfter, isBefore } from 'date-fns';
import { Routine, RoutineStats } from './types';

export const generateId = (): string => Math.random().toString(36).substring(2, 9);

export const getTodayISO = (): string => format(new Date(), 'yyyy-MM-dd');

export const isRoutineScheduledForDate = (routine: Routine, date: Date): boolean => {
  const dayIndex = getDay(date); // 0 = Sunday
  return routine.daysOfWeek.includes(dayIndex);
};

export const calculateStats = (routine: Routine): RoutineStats => {
  const today = new Date();
  const todayISO = format(today, 'yyyy-MM-dd');
  
  // Calculate Current Streak
  let currentStreak = 0;
  let checkDate = new Date();
  
  // If not completed today, we need to check if we should count from today or yesterday.
  const isCompletedToday = routine.completedDates.includes(todayISO);
  
  // If not completed today, and today IS a scheduled day, the streak might be broken unless we fill it today.
  // But strictly speaking, if I haven't done it today yet, my streak from yesterday is still valid until the day ends.
  // For display purposes, we usually count "active streak".
  
  if (!isCompletedToday) {
      checkDate = subDays(checkDate, 1);
  }

  let loops = 0;
  while (loops < 365) { 
      const iso = format(checkDate, 'yyyy-MM-dd');
      
      if (isRoutineScheduledForDate(routine, checkDate)) {
          if (routine.completedDates.includes(iso)) {
              currentStreak++;
          } else {
              // If it was scheduled but not done, streak ends
              break;
          }
      } 
      // If not scheduled, we skip this day and continue checking previous days without breaking streak
      
      checkDate = subDays(checkDate, 1);
      loops++;
  }

  // Calculate longest streak
  let longestStreak = 0;
  let tempStreak = 0;
  
  // Check last 365 days
  const historyStart = subDays(new Date(), 365);
  const days = eachDayOfInterval({ start: historyStart, end: new Date() });
  
  days.forEach(day => {
      const iso = format(day, 'yyyy-MM-dd');
      if (isRoutineScheduledForDate(routine, day)) {
          if (routine.completedDates.includes(iso)) {
              tempStreak++;
          } else {
              longestStreak = Math.max(longestStreak, tempStreak);
              tempStreak = 0;
          }
      }
  });
  longestStreak = Math.max(longestStreak, tempStreak);


  return {
    currentStreak,
    longestStreak,
    totalCompletions: routine.completedDates.length,
    completionRate: 0 
  };
};

export const getWeeklyProgress = (routines: Routine[]) => {
    const start = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
    const end = endOfWeek(new Date(), { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start, end });
    
    return weekDays.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const dayName = format(day, 'EEE');
        
        let completedCount = 0;
        let scheduledCount = 0;

        routines.forEach(r => {
            if (isRoutineScheduledForDate(r, day)) {
                scheduledCount++;
                if (r.completedDates.includes(dateStr)) completedCount++;
            }
        });

        return {
            name: dayName,
            date: dateStr,
            completed: completedCount,
            total: scheduledCount > 0 ? scheduledCount : 0
        };
    });
};

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};
