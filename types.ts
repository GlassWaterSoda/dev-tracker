
export interface Track {
  id: string;
  name: string;
  color: string;
  projectUrl?: string; // GitHub project or docs link
}

export interface LogEntry {
  id: string;
  trackId: string;
  duration: number; // in hours
  date: string; // ISO string
  startTime?: string; // HH:mm format
  endTime?: string; // HH:mm format
  concepts: string;
  difficulty: number; // 1-10
  resources?: string;
}

export interface UserStats {
  targetDate: string;
  totalHours: number;
  weeklyHours: number;
  streak: number;
}

export interface HeatmapData {
  date: string;
  count: number;
}
