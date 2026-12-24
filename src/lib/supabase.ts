import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AppNotification,
  AppState,
  DailyTask,
  FutureTask,
  Goal,
  Reminder,
  Transaction,
} from '../types/app';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('YOUR_PROJECT_REF') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export async function getActiveUserId(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function fetchUserStateFromSupabase(
  userId: string
): Promise<Partial<AppState> | null> {
  if (!supabase) return null;
  const [dailyRes, futureRes, txRes, goalRes, remRes, notifRes] = await Promise.all([
    supabase.from('daily_tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('future_tasks').select('*').eq('user_id', userId).order('target_date', { ascending: true }),
    supabase.from('transactions').select('*').eq('user_id', userId).order('date', { ascending: false }),
    supabase.from('goals').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('reminders').select('*').eq('user_id', userId).order('time', { ascending: true }),
    supabase.from('notifications').select('*').eq('user_id', userId).order('timestamp', { ascending: false }).limit(40),
  ]);

  if (
    dailyRes.error ||
    futureRes.error ||
    txRes.error ||
    goalRes.error ||
    remRes.error ||
    notifRes.error
  ) {
    return null;
  }

  const dailyTasks: DailyTask[] = (dailyRes.data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    note: r.note ?? undefined,
    date: r.date,
    time: r.time ?? undefined,
    category: r.category,
    priority: r.priority,
    completed: r.completed,
    createdAt: r.created_at,
  }));

  const futureTasks: FutureTask[] = (futureRes.data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    note: r.note ?? undefined,
    targetDate: r.target_date,
    category: r.category,
    priority: r.priority,
    completed: r.completed,
    createdAt: r.created_at,
  }));

  const transactions: Transaction[] = (txRes.data ?? []).map((r) => ({
    id: r.id,
    type: r.type,
    title: r.title,
    amount: Number(r.amount),
    category: r.category,
    date: r.date,
    note: r.note ?? undefined,
    createdAt: r.created_at,
  }));

  const goals: Goal[] = (goalRes.data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description ?? undefined,
    category: r.category,
    startDate: r.start_date,
    endDate: r.end_date,
    milestones: Array.isArray(r.milestones) ? r.milestones : [],
    colorAccent: r.color_accent,
    createdAt: r.created_at,
  }));

  const reminders: Reminder[] = (remRes.data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    note: r.note ?? undefined,
    time: r.time,
    date: r.date,
    repeat: r.repeat,
    enabled: r.enabled,
    lastTriggeredDate: r.last_triggered_date ?? undefined,
    createdAt: r.created_at,
  }));

  const notifications: AppNotification[] = (notifRes.data ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    message: r.message,
    timestamp: r.timestamp,
    read: r.read,
    kind: r.kind,
  }));

  return {
    dailyTasks,
    futureTasks,
    transactions,
    goals,
    reminders,
    notifications,
  };
}

export const supabaseSync = {
  async upsertDailyTask(task: DailyTask, userId: string) {
    if (!supabase) return;
    await supabase.from('daily_tasks').upsert({
      id: task.id,
      user_id: userId,
      title: task.title,
      note: task.note ?? null,
      date: task.date,
      time: task.time ?? null,
      category: task.category,
      priority: task.priority,
      completed: task.completed,
      created_at: task.createdAt,
    });
  },
  async deleteDailyTask(id: string, userId: string) {
    if (!supabase) return;
    await supabase.from('daily_tasks').delete().eq('id', id).eq('user_id', userId);
  },
  async upsertFutureTask(task: FutureTask, userId: string) {
    if (!supabase) return;
    await supabase.from('future_tasks').upsert({
      id: task.id,
      user_id: userId,
      title: task.title,
      note: task.note ?? null,
      target_date: task.targetDate,
      category: task.category,
      priority: task.priority,
      completed: task.completed,
      created_at: task.createdAt,
    });
  },
  async deleteFutureTask(id: string, userId: string) {
    if (!supabase) return;
    await supabase.from('future_tasks').delete().eq('id', id).eq('user_id', userId);
  },
  async upsertTransaction(tx: Transaction, userId: string) {
    if (!supabase) return;
    await supabase.from('transactions').upsert({
      id: tx.id,
      user_id: userId,
      type: tx.type,
      title: tx.title,
      amount: tx.amount,
      category: tx.category,
      date: tx.date,
      note: tx.note ?? null,
      created_at: tx.createdAt,
    });
  },
  async deleteTransaction(id: string, userId: string) {
    if (!supabase) return;
    await supabase.from('transactions').delete().eq('id', id).eq('user_id', userId);
  },
  async upsertGoal(goal: Goal, userId: string) {
    if (!supabase) return;
    await supabase.from('goals').upsert({
      id: goal.id,
      user_id: userId,
      title: goal.title,
      description: goal.description ?? null,
      category: goal.category,
      start_date: goal.startDate,
      end_date: goal.endDate,
      milestones: goal.milestones,
      color_accent: goal.colorAccent,
      created_at: goal.createdAt,
    });
  },
  async deleteGoal(id: string, userId: string) {
    if (!supabase) return;
    await supabase.from('goals').delete().eq('id', id).eq('user_id', userId);
  },
  async upsertReminder(rem: Reminder, userId: string) {
    if (!supabase) return;
    await supabase.from('reminders').upsert({
      id: rem.id,
      user_id: userId,
      title: rem.title,
      note: rem.note ?? null,
      time: rem.time,
      date: rem.date,
      repeat: rem.repeat,
      enabled: rem.enabled,
      last_triggered_date: rem.lastTriggeredDate ?? null,
      created_at: rem.createdAt,
    });
  },
  async deleteReminder(id: string, userId: string) {
    if (!supabase) return;
    await supabase.from('reminders').delete().eq('id', id).eq('user_id', userId);
  },
  async upsertNotification(n: AppNotification, userId: string) {
    if (!supabase) return;
    await supabase.from('notifications').upsert({
      id: n.id,
      user_id: userId,
      title: n.title,
      message: n.message,
      timestamp: n.timestamp,
      read: n.read,
      kind: n.kind,
    });
  },
  async markAllNotificationsRead(userId: string) {
    if (!supabase) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', userId);
  },
  async clearNotifications(userId: string) {
    if (!supabase) return;
    await supabase.from('notifications').delete().eq('user_id', userId);
  },
};
