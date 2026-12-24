import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchUserStateFromSupabase,
  getActiveUserId,
  isSupabaseConfigured,
  supabase,
  supabaseSync,
} from '../lib/supabase';
import type {
  AppNotification,
  AppState,
  DailyTask,
  FutureTask,
  Goal,
  Reminder,
  Transaction,
} from '../types/app';
import { generateId, getTodayISO, toFaDigits } from '../utils/persian';

const STORAGE_KEY = 'ovo_state_v1';

function createEmptyState(): AppState {
  return {
    dailyTasks: [],
    futureTasks: [],
    transactions: [],
    goals: [],
    reminders: [],
    notifications: [],
    theme: 'light',
  };
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      dailyTasks: Array.isArray(parsed.dailyTasks) ? parsed.dailyTasks : [],
      futureTasks: Array.isArray(parsed.futureTasks) ? parsed.futureTasks : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return createEmptyState();
  }
}

export interface ToastPayload {
  id: string;
  title: string;
  message: string;
  kind: 'reminder' | 'milestone' | 'system';
}

export function useAppStore() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeToast, setActiveToast] = useState<ToastPayload | null>(null);
  const [supabaseUserId, setSupabaseUserId] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'default'
  );

  // Sync ref for async callbacks
  useEffect(() => {
    userIdRef.current = supabaseUserId;
  }, [supabaseUserId]);

  // Connect optional Supabase auth & initial cloud load
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const hydrate = async (uid: string | null) => {
      if (!active) return;
      setSupabaseUserId(uid);
      if (!uid) return;
      const remote = await fetchUserStateFromSupabase(uid);
      if (active && remote) {
        setState((prev) => ({
          ...prev,
          ...remote,
        }));
      }
    };

    getActiveUserId().then(hydrate);

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      hydrate(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Apply Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Auto-dismiss Dynamic Island toast
  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(() => {
      setActiveToast((curr) => (curr?.id === activeToast.id ? null : curr));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [activeToast]);

  const emitNotification = useCallback(
    (title: string, message: string, kind: AppNotification['kind'] = 'system') => {
      const notif: AppNotification = {
        id: generateId(),
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
        kind,
      };
      setState((prev) => ({
        ...prev,
        notifications: [notif, ...prev.notifications].slice(0, 40),
      }));
      setActiveToast({ id: notif.id, title, message, kind });
      if (userIdRef.current) {
        void supabaseSync.upsertNotification(notif, userIdRef.current);
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, { body: message, dir: 'rtl', lang: 'fa' });
        } catch {
          // Ignore if blocked in iframe
        }
      }
    },
    []
  );

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      emitNotification('اعلان درون‌برنامه‌ای فعال است', 'مرورگر شما از اعلان سیستمی پشتیبانی نمی‌کند.');
      return 'denied' as NotificationPermission;
    }
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
      if (result === 'granted') {
        emitNotification('اعلان‌های مرورگر فعال شد', 'یادآوری‌های زمان‌بندی‌شده به موقع اطلاع‌رسانی می‌شوند.');
      }
      return result;
    } catch {
      return 'denied' as NotificationPermission;
    }
  }, [emitNotification]);

  // Live reminder scheduler (runs every 20 seconds)
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const todayISO = getTodayISO();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${hh}:${mm}`;
      const currentDayOfWeek = now.getDay();

      setState((prev) => {
        const triggered: Reminder[] = [];
        const updatedReminders = prev.reminders.map((r) => {
          if (!r.enabled || r.time !== currentTime || r.lastTriggeredDate === todayISO) {
            return r;
          }
          const matchesDate =
            r.repeat === 'daily' ||
            (r.repeat === 'once' && r.date === todayISO) ||
            (r.repeat === 'weekly' && new Date(`${r.date}T12:00:00`).getDay() === currentDayOfWeek);

          if (matchesDate) {
            triggered.push({ ...r, lastTriggeredDate: todayISO });
            return { ...r, lastTriggeredDate: todayISO };
          }
          return r;
        });

        if (triggered.length === 0) return prev;

        const first = triggered[0];
        const newNotifs: AppNotification[] = triggered.map((r) => ({
          id: generateId(),
          title: `یادآوری: ${r.title}`,
          message: r.note || `زمان انجام در ساعت ${toFaDigits(r.time)} فرا رسید.`,
          timestamp: new Date().toISOString(),
          read: false,
          kind: 'reminder',
        }));

        window.setTimeout(() => {
          setActiveToast({
            id: newNotifs[0].id,
            title: newNotifs[0].title,
            message: newNotifs[0].message,
            kind: 'reminder',
          });
          if (userIdRef.current) {
            triggered.forEach((r) => void supabaseSync.upsertReminder(r, userIdRef.current!));
            newNotifs.forEach((n) => void supabaseSync.upsertNotification(n, userIdRef.current!));
          }
          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            try {
              new Notification(`یادآوری: ${first.title}`, {
                body: first.note || `ساعت ${toFaDigits(first.time)}`,
                dir: 'rtl',
                lang: 'fa',
              });
            } catch {
              // ignore iframe restriction
            }
          }
        }, 0);

        return {
          ...prev,
          reminders: updatedReminders,
          notifications: [...newNotifs, ...prev.notifications].slice(0, 40),
        };
      });
    };

    const interval = window.setInterval(checkReminders, 20_000);
    return () => window.clearInterval(interval);
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  // --- Daily Tasks ---
  const addDailyTask = useCallback((task: Omit<DailyTask, 'id' | 'createdAt'>) => {
    const item: DailyTask = {
      ...task,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      dailyTasks: [item, ...prev.dailyTasks],
    }));
    if (userIdRef.current) void supabaseSync.upsertDailyTask(item, userIdRef.current);
    setActiveToast({
      id: generateId(),
      title: 'کار جدید ثبت شد',
      message: `«${item.title}» به برنامه اضافه شد.`,
      kind: 'system',
    });
  }, []);

  const toggleDailyTask = useCallback(
    (id: string) => {
      let milestoneMsg: { title: string; message: string } | null = null;
      let updatedTask: DailyTask | null = null;
      setState((prev) => {
        const target = prev.dailyTasks.find((t) => t.id === id);
        if (!target) return prev;
        updatedTask = { ...target, completed: !target.completed };
        const nextTasks = prev.dailyTasks.map((t) => (t.id === id ? updatedTask! : t));
        if (!target.completed) {
          const sameDay = nextTasks.filter((t) => t.date === target.date);
          const doneCount = sameDay.filter((t) => t.completed).length;
          if (sameDay.length > 0 && doneCount === sameDay.length) {
            milestoneMsg = {
              title: 'عملکرد ۱۰۰٪ عالی!',
              message: `تمام ${toFaDigits(sameDay.length)} کار این روز با موفقیت تکمیل شد.`,
            };
          }
        }
        return { ...prev, dailyTasks: nextTasks };
      });

      if (updatedTask && userIdRef.current) {
        void supabaseSync.upsertDailyTask(updatedTask, userIdRef.current);
      }

      if (milestoneMsg) {
        const msg = milestoneMsg as { title: string; message: string };
        window.setTimeout(() => {
          emitNotification(msg.title, msg.message, 'milestone');
        }, 120);
      }
    },
    [emitNotification]
  );

  const deleteDailyTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter((t) => t.id !== id),
    }));
    if (userIdRef.current) void supabaseSync.deleteDailyTask(id, userIdRef.current);
  }, []);

  const updateDailyTask = useCallback((id: string, patch: Partial<DailyTask>) => {
    let updated: DailyTask | null = null;
    setState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, ...patch };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertDailyTask(updated, userIdRef.current);
    }
    setActiveToast({
      id: generateId(),
      title: 'کار ویرایش شد',
      message: 'تغییرات با موفقیت ذخیره شد.',
      kind: 'system',
    });
  }, []);

  // --- Future Tasks ---
  const addFutureTask = useCallback((task: Omit<FutureTask, 'id' | 'createdAt'>) => {
    const item: FutureTask = {
      ...task,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      futureTasks: [item, ...prev.futureTasks],
    }));
    if (userIdRef.current) void supabaseSync.upsertFutureTask(item, userIdRef.current);
    setActiveToast({
      id: generateId(),
      title: 'برنامه آینده ذخیره شد',
      message: `«${item.title}» ثبت گردید.`,
      kind: 'system',
    });
  }, []);

  const toggleFutureTask = useCallback((id: string) => {
    let updated: FutureTask | null = null;
    setState((prev) => ({
      ...prev,
      futureTasks: prev.futureTasks.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, completed: !t.completed };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertFutureTask(updated, userIdRef.current);
    }
  }, []);

  const updateFutureTask = useCallback((id: string, patch: Partial<FutureTask>) => {
    let updated: FutureTask | null = null;
    setState((prev) => ({
      ...prev,
      futureTasks: prev.futureTasks.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, ...patch };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertFutureTask(updated, userIdRef.current);
    }
    setActiveToast({
      id: generateId(),
      title: 'کار آینده ویرایش شد',
      message: 'تغییرات با موفقیت ذخیره شد.',
      kind: 'system',
    });
  }, []);

  const deleteFutureTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      futureTasks: prev.futureTasks.filter((t) => t.id !== id),
    }));
    if (userIdRef.current) void supabaseSync.deleteFutureTask(id, userIdRef.current);
  }, []);

  const moveFutureTaskToToday = useCallback((id: string) => {
    let created: DailyTask | null = null;
    setState((prev) => {
      const target = prev.futureTasks.find((t) => t.id === id);
      if (!target) return prev;
      created = {
        id: generateId(),
        title: target.title,
        note: target.note,
        date: getTodayISO(),
        category: target.category,
        priority: target.priority,
        completed: target.completed,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        futureTasks: prev.futureTasks.filter((t) => t.id !== id),
        dailyTasks: [created, ...prev.dailyTasks],
      };
    });
    if (created && userIdRef.current) {
      void supabaseSync.deleteFutureTask(id, userIdRef.current);
      void supabaseSync.upsertDailyTask(created, userIdRef.current);
    }
    setActiveToast({
      id: generateId(),
      title: 'به کارهای امروز منتقل شد',
      message: 'درصد پیشرفت امروز به‌صورت خودکار به‌روزرسانی شد.',
      kind: 'system',
    });
  }, []);

  // --- Transactions ---
  const addTransaction = useCallback((tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const item: Transaction = {
      ...tx,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      transactions: [item, ...prev.transactions],
    }));
    if (userIdRef.current) void supabaseSync.upsertTransaction(item, userIdRef.current);
    setActiveToast({
      id: generateId(),
      title: item.type === 'income' ? 'درآمد ثبت شد' : 'هزینه ثبت شد',
      message: `«${item.title}» در دفتر مالی اضافه گردید.`,
      kind: 'system',
    });
  }, []);

  const updateTransaction = useCallback((id: string, patch: Partial<Transaction>) => {
    let updated: Transaction | null = null;
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => {
        if (t.id !== id) return t;
        updated = { ...t, ...patch };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertTransaction(updated, userIdRef.current);
    }
    setActiveToast({
      id: generateId(),
      title: 'تراکنش ویرایش شد',
      message: 'تغییرات مالی ذخیره گردید.',
      kind: 'system',
    });
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
    if (userIdRef.current) void supabaseSync.deleteTransaction(id, userIdRef.current);
  }, []);

  // --- Goals ---
  const addGoal = useCallback((goal: Omit<Goal, 'id' | 'createdAt'>) => {
    const item: Goal = {
      ...goal,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      goals: [item, ...prev.goals],
    }));
    if (userIdRef.current) void supabaseSync.upsertGoal(item, userIdRef.current);
    setActiveToast({
      id: generateId(),
      title: 'هدف جدید تعریف شد',
      message: `«${item.title}» با بازه زمانی مشخص ثبت شد.`,
      kind: 'milestone',
    });
  }, []);

  const toggleGoalMilestone = useCallback(
    (goalId: string, milestoneId: string) => {
      let achievedTitle: string | null = null;
      let updatedGoal: Goal | null = null;
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const nextMilestones = g.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: !m.completed } : m
          );
          const allDone =
            nextMilestones.length > 0 && nextMilestones.every((m) => m.completed);
          const wasAllDone =
            g.milestones.length > 0 && g.milestones.every((m) => m.completed);
          if (allDone && !wasAllDone) achievedTitle = g.title;
          updatedGoal = { ...g, milestones: nextMilestones };
          return updatedGoal;
        }),
      }));

      if (updatedGoal && userIdRef.current) {
        void supabaseSync.upsertGoal(updatedGoal, userIdRef.current);
      }

      if (achievedTitle) {
        const title = achievedTitle;
        window.setTimeout(() => {
          emitNotification('تبریک! هدف تکمیل شد', `تمامی مراحل هدف «${title}» انجام شد.`, 'milestone');
        }, 120);
      }
    },
    [emitNotification]
  );

  const addGoalMilestone = useCallback((goalId: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    let updatedGoal: Goal | null = null;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        updatedGoal = {
          ...g,
          milestones: [
            ...g.milestones,
            { id: generateId(), title: trimmed, completed: false },
          ],
        };
        return updatedGoal;
      }),
    }));
    if (updatedGoal && userIdRef.current) {
      void supabaseSync.upsertGoal(updatedGoal, userIdRef.current);
    }
  }, []);

  const updateGoal = useCallback((id: string, patch: Partial<Goal>) => {
    let updated: Goal | null = null;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== id) return g;
        updated = { ...g, ...patch };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertGoal(updated, userIdRef.current);
    }
    setActiveToast({
      id: generateId(),
      title: 'هدف ویرایش شد',
      message: 'تغییرات هدف با موفقیت ذخیره شد.',
      kind: 'milestone',
    });
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== id),
    }));
    if (userIdRef.current) void supabaseSync.deleteGoal(id, userIdRef.current);
  }, []);

  // --- Reminders ---
  const addReminder = useCallback((rem: Omit<Reminder, 'id' | 'createdAt'>) => {
    const item: Reminder = {
      ...rem,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reminders: [item, ...prev.reminders],
    }));
    if (userIdRef.current) void supabaseSync.upsertReminder(item, userIdRef.current);
    setActiveToast({
      id: generateId(),
      title: 'یادآوری تنظیم شد',
      message: `ساعت ${toFaDigits(item.time)} برای «${item.title}» فعال است.`,
      kind: 'reminder',
    });
  }, []);

  const toggleReminder = useCallback((id: string) => {
    let updated: Reminder | null = null;
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => {
        if (r.id !== id) return r;
        updated = { ...r, enabled: !r.enabled };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertReminder(updated, userIdRef.current);
    }
  }, []);

  const updateReminder = useCallback((id: string, patch: Partial<Reminder>) => {
    let updated: Reminder | null = null;
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => {
        if (r.id !== id) return r;
        updated = { ...r, ...patch };
        return updated;
      }),
    }));
    if (updated && userIdRef.current) {
      void supabaseSync.upsertReminder(updated, userIdRef.current);
    }
    setActiveToast({
      id: generateId(),
      title: 'یادآوری ویرایش شد',
      message: 'زمان‌بندی جدید ذخیره گردید.',
      kind: 'reminder',
    });
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
    if (userIdRef.current) void supabaseSync.deleteReminder(id, userIdRef.current);
  }, []);

  // --- Notifications ---
  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    if (userIdRef.current) void supabaseSync.markAllNotificationsRead(userIdRef.current);
  }, []);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: [],
    }));
    if (userIdRef.current) void supabaseSync.clearNotifications(userIdRef.current);
  }, []);

  // --- Backup / Clear ---
  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ovo-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setActiveToast({
      id: generateId(),
      title: 'پشتیبان دانلود شد',
      message: 'فایل JSON داده‌های شما ذخیره شد.',
      kind: 'system',
    });
  }, [state]);

  const importData = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<AppState>;
        if (!parsed || typeof parsed !== 'object') return;
        setState((prev) => ({
          dailyTasks: Array.isArray(parsed.dailyTasks) ? parsed.dailyTasks : prev.dailyTasks,
          futureTasks: Array.isArray(parsed.futureTasks) ? parsed.futureTasks : prev.futureTasks,
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : prev.transactions,
          goals: Array.isArray(parsed.goals) ? parsed.goals : prev.goals,
          reminders: Array.isArray(parsed.reminders) ? parsed.reminders : prev.reminders,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : prev.notifications,
          theme: parsed.theme === 'dark' ? 'dark' : prev.theme,
        }));
        setActiveToast({
          id: generateId(),
          title: 'بازیابی موفق بود',
          message: 'اطلاعات فایل پشتیبان بارگذاری شد.',
          kind: 'system',
        });
      } catch {
        setActiveToast({
          id: generateId(),
          title: 'خطا در فایل پشتیبان',
          message: 'ساختار فایل JSON معتبر نیست.',
          kind: 'system',
        });
      }
    };
    reader.readAsText(file);
  }, []);

  const clearAllData = useCallback(() => {
    setState((prev) => ({
      ...createEmptyState(),
      theme: prev.theme,
    }));
    setActiveToast({
      id: generateId(),
      title: 'همه اطلاعات پاک شد',
      message: 'برنامه اکنون آماده ثبت اطلاعات جدید است.',
      kind: 'system',
    });
  }, []);

  return {
    state,
    activeToast,
    dismissToast: () => setActiveToast(null),
    supabaseConnected: Boolean(isSupabaseConfigured && supabaseUserId),
    supabaseConfigured: isSupabaseConfigured,
    notificationPermission,
    requestNotificationPermission,
    emitNotification,
    toggleTheme,
    addDailyTask,
    toggleDailyTask,
    deleteDailyTask,
    updateDailyTask,
    addFutureTask,
    toggleFutureTask,
    updateFutureTask,
    deleteFutureTask,
    moveFutureTaskToToday,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addGoal,
    updateGoal,
    toggleGoalMilestone,
    addGoalMilestone,
    deleteGoal,
    addReminder,
    updateReminder,
    toggleReminder,
    deleteReminder,
    markAllNotificationsRead,
    clearNotifications,
    exportData,
    importData,
    clearAllData,
  };
}
