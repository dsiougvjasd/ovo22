export type TabId = 'dashboard' | 'tasks' | 'finance' | 'goals' | 'reminders';

export type WeekDayKey = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = شنبه, 6 = جمعه

export type Priority = 'high' | 'medium' | 'low';

export interface DailyTask {
  id: string;
  title: string;
  note?: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  category: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

export interface FutureTask {
  id: string;
  title: string;
  note?: string;
  targetDate: string; // YYYY-MM-DD
  category: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  amount: number; // Toman
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  milestones: GoalMilestone[];
  colorAccent: 'sky' | 'teal' | 'indigo' | 'amber' | 'rose';
  createdAt: string;
}

export type RepeatType = 'once' | 'daily' | 'weekly';

export interface Reminder {
  id: string;
  title: string;
  note?: string;
  time: string; // HH:mm
  date: string; // YYYY-MM-DD (used for 'once' or next reference)
  repeat: RepeatType;
  enabled: boolean;
  lastTriggeredDate?: string; // YYYY-MM-DD to prevent duplicate fires
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string; // ISO
  read: boolean;
  kind: 'reminder' | 'milestone' | 'system';
}

export type QuickAddKind =
  | 'daily-task'
  | 'future-task'
  | 'expense'
  | 'income'
  | 'goal'
  | 'reminder';

export type EditingTarget =
  | { kind: 'daily-task'; item: DailyTask }
  | { kind: 'future-task'; item: FutureTask }
  | { kind: 'expense' | 'income'; item: Transaction }
  | { kind: 'goal'; item: Goal }
  | { kind: 'reminder'; item: Reminder };

export interface AppState {
  dailyTasks: DailyTask[];
  futureTasks: FutureTask[];
  transactions: Transaction[];
  goals: Goal[];
  reminders: Reminder[];
  notifications: AppNotification[];
  theme: 'light' | 'dark';
}
