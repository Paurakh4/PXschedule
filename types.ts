
export type Frequency = 'daily' | 'weekly' | 'monthly';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';

export interface Routine {
  id: string;
  title: string;
  description?: string;
  frequency: Frequency; // Kept for backward compatibility
  daysOfWeek: number[]; // 0 = Sunday, 1 = Monday, etc.
  timeOfDay: TimeOfDay;
  duration?: number; // Estimated duration in minutes
  category: string;
  icon: string;
  createdAt: string;
  completedDates: string[]; // ISO Date strings (YYYY-MM-DD)
  archived: boolean;
}

export interface RoutineStats {
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  totalCompletions: number;
}

export type ViewState = 'dashboard' | 'analytics' | 'planner';

export interface AIPlanResponse {
  routines: {
    title: string;
    description: string;
    frequency: Frequency;
    daysOfWeek: number[];
    timeOfDay: TimeOfDay;
    duration: number;
    category: string;
    icon: string;
  }[];
  advice: string;
}
