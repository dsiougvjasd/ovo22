import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyTask, Goal, QuickAddKind, Reminder, TabId } from '../types/app';
import {
  daysUntil,
  formatNumberFa,
  getTodayISO,
  getWeekDays,
  PRIORITY_LABELS,
  toFaDigits,
} from '../utils/persian';
import { AnimatedNumber } from './AnimatedNumber';
import { CompletionRing } from './CompletionRing';

interface DashboardViewProps {
  dailyTasks: DailyTask[];
  goals: Goal[];
  reminders: Reminder[];
  theme: 'light' | 'dark';
  onToggleTask: (id: string) => void;
  onEditTask: (task: DailyTask) => void;
  onDeleteTask: (id: string) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenQuickAdd: (kind: QuickAddKind, presetDate?: string) => void;
  onSelectTasksDay: (iso: string) => void;
}

export function DashboardView({
  dailyTasks,
  goals,
  reminders,
  theme,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onNavigateTab,
  onOpenQuickAdd,
  onSelectTasksDay,
}: DashboardViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const todayISO = getTodayISO();

  const weekDays = useMemo(() => getWeekDays(weekOffset), [weekOffset]);

  const weeklyStats = useMemo(() => {
    return weekDays.map((day) => {
      const tasks = dailyTasks.filter((t) => t.date === day.iso);
      const done = tasks.filter((t) => t.completed).length;
      const total = tasks.length;
      const percent = total === 0 ? 0 : Math.round((done / total) * 100);
      return {
        ...day,
        done,
        undone: total - done,
        total,
        percent,
      };
    });
  }, [weekDays, dailyTasks]);

  const weekTotalTasks = weeklyStats.reduce((s, d) => s + d.total, 0);
  const weekDoneTasks = weeklyStats.reduce((s, d) => s + d.done, 0);
  const weekAvgPercent =
    weekTotalTasks === 0 ? 0 : Math.round((weekDoneTasks / weekTotalTasks) * 100);

  const todayTasks = useMemo(
    () => dailyTasks.filter((t) => t.date === todayISO),
    [dailyTasks, todayISO]
  );
  const todayDone = todayTasks.filter((t) => t.completed).length;
  const todayUndone = todayTasks.length - todayDone;
  const todayPercent =
    todayTasks.length === 0 ? 0 : Math.round((todayDone / todayTasks.length) * 100);

  const sortedTodayTasks = useMemo(() => {
    return [...todayTasks].sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [todayTasks]);

  const activeReminders = useMemo(
    () =>
      reminders
        .filter((r) => r.enabled)
        .slice()
        .sort((a, b) => a.time.localeCompare(b.time))
        .slice(0, 3),
    [reminders]
  );

  const topGoals = useMemo(() => goals.slice(0, 3), [goals]);

  const tickColor = theme === 'dark' ? '#cbd5e1' : '#334155';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.08)';

  return (
    <div className="space-y-5 pb-28 sm:space-y-6">
      {/* 1. Completion Circle Hero (Top) */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel glass-specular rounded-[28px] p-5 sm:p-6"
      >
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <CompletionRing
              percentage={todayPercent}
              size={156}
              strokeWidth={12}
              label="تکمیل امروز"
              sublabel={`${toFaDigits(todayDone)} از ${toFaDigits(todayTasks.length)}`}
            />

            <div className="text-center sm:text-right">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                خلاصه روزانه
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                میانگین پیشرفت هفته:{' '}
                <span className="font-semibold text-sky-700 dark:text-sky-300 font-num">
                  {toFaDigits(weekAvgPercent)}٪
                </span>
              </p>

              <div className="mt-4 flex items-center justify-center gap-6 sm:justify-start">
                <div>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    انجام‌شده
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1">
                    <AnimatedNumber
                      value={todayDone}
                      className="text-2xl font-bold text-teal-600 dark:text-teal-400"
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400">کار</span>
                  </div>
                </div>
                <div className="h-9 w-px bg-slate-900/10 dark:bg-white/12" />
                <div>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    باقی‌مانده
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1">
                    <AnimatedNumber
                      value={todayUndone}
                      className="text-2xl font-bold text-amber-600 dark:text-amber-400"
                    />
                    <span className="text-xs text-slate-500 dark:text-slate-400">کار</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onOpenQuickAdd('daily-task', todayISO)}
            className="flex h-11 items-center gap-1.5 rounded-2xl bg-sky-600 px-4 text-xs sm:text-sm font-semibold text-white shadow-md shadow-sky-600/25 transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>افزودن کار امروز</span>
          </motion.button>
        </div>
      </motion.section>

      {/* 2. Today's Tasks (Directly below the circle) */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel rounded-[28px] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            کارهای امروز
          </h2>
          <button
            type="button"
            onClick={() => {
              onSelectTasksDay(todayISO);
              onNavigateTab('tasks');
            }}
            className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300 whitespace-nowrap"
          >
            مشاهده همه
          </button>
        </div>

        {sortedTodayTasks.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              هنوز کاری برای امروز ثبت نشده است.
            </p>
            <button
              type="button"
              onClick={() => onOpenQuickAdd('daily-task', todayISO)}
              className="mt-3 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
            >
              ثبت اولین کار
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-900/8 dark:divide-white/8">
            <AnimatePresence initial={false}>
              {sortedTodayTasks.map((task) => (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className="flex items-center gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.85 }}
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.completed ? 'علامت به عنوان انجام‌نشده' : 'تکمیل کار'}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                      task.completed
                        ? 'border-teal-500 bg-teal-500 text-white shadow-sm shadow-teal-500/30'
                        : 'border-slate-400/70 bg-white/40 hover:border-sky-500 dark:border-slate-500 dark:bg-white/5'
                    }`}
                  >
                    <AnimatePresence>
                      {task.completed && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm font-medium transition-colors ${
                        task.completed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {task.category}
                      {task.time ? ` · ساعت ${toFaDigits(task.time)}` : ''}
                      {` · ${PRIORITY_LABELS[task.priority]}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label="ویرایش کار"
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-sky-500/12 hover:text-sky-700 dark:hover:text-sky-300"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label="حذف کار"
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </motion.section>

      {/* 3. Weekly Progress Chart — Strictly LINE CHART ONLY (Below Today's Tasks) */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel rounded-[28px] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                نمودار خطی پیشرفت شنبه تا جمعه
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              درصدها به‌صورت خودکار با تیک زدن کارهای هر روز به‌روز می‌شوند
            </p>
          </div>

          <div className="glass-subtle flex items-center gap-1 rounded-xl p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w - 1)}
              aria-label="هفته قبل"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              {weekOffset === 0
                ? 'این هفته'
                : weekOffset > 0
                ? `${toFaDigits(weekOffset)} هفته بعد`
                : `${toFaDigits(Math.abs(weekOffset))} هفته قبل`}
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w + 1)}
              aria-label="هفته بعد"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white/60 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5 h-[240px] w-full sm:h-[268px]" dir="ltr">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={weeklyStats} margin={{ top: 14, right: 16, left: -16, bottom: 6 }}>
              <defs>
                <linearGradient id="ovoLineStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0284c7" />
                  <stop offset="50%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#14b8a6" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: tickColor, fontSize: 12, fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 20, 40, 60, 80, 100]}
                tickFormatter={(v) => `${toFaDigits(v)}٪`}
                tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as (typeof weeklyStats)[number];
                  return (
                    <div className="glass-panel-elevated rounded-2xl px-3.5 py-2.5 text-right text-xs">
                      <p className="font-bold text-slate-900 dark:text-white">{item.fullLabel}</p>
                      <p className="mt-1 font-semibold text-sky-700 dark:text-sky-300 font-num">
                        پیشرفت: {toFaDigits(item.percent)}٪
                      </p>
                      <p className="text-slate-600 dark:text-slate-300 font-num">
                        انجام‌شده: {toFaDigits(item.done)} از {toFaDigits(item.total)}
                      </p>
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="percent"
                stroke="url(#ovoLineStroke)"
                strokeWidth={3.5}
                dot={{ r: 5.5, fill: '#0ea5e9', stroke: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 7.5, fill: '#14b8a6', stroke: '#ffffff', strokeWidth: 2.5 }}
                animationDuration={650}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Clickable Saturday-to-Friday quick readout strip */}
        <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
          {weeklyStats.map((day) => (
            <motion.button
              key={day.iso}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                onSelectTasksDay(day.iso);
                onNavigateTab('tasks');
              }}
              className={`flex flex-col items-center rounded-2xl py-2 px-1 transition-colors ${
                day.isToday
                  ? 'glass-lens text-sky-800 dark:text-sky-100'
                  : 'text-slate-600 hover:bg-white/45 dark:text-slate-300 dark:hover:bg-white/8'
              }`}
            >
              <span className="text-[10px] sm:text-xs font-medium whitespace-nowrap">
                <span className="sm:hidden">{day.shortName}</span>
                <span className="hidden sm:inline">{day.name}</span>
              </span>
              <span className="mt-1 text-xs sm:text-sm font-bold font-num">
                {toFaDigits(day.percent)}٪
              </span>
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* Optional compact Goals & Reminders row below */}
      {(topGoals.length > 0 || activeReminders.length > 0) && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <section className="glass-panel rounded-[26px] p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Target className="h-4.5 w-4.5 text-sky-600 dark:text-sky-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  هدف‌های فعال
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('goals')}
                className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300"
              >
                مدیریت
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {topGoals.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">هدفی ثبت نشده است.</p>
              ) : (
                topGoals.map((g) => {
                  const done = g.milestones.filter((m) => m.completed).length;
                  const pct =
                    g.milestones.length === 0
                      ? 0
                      : Math.round((done / g.milestones.length) * 100);
                  const remain = daysUntil(g.endDate);
                  return (
                    <div key={g.id}>
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                          {g.title}
                        </span>
                        <span className="shrink-0 font-num font-semibold text-sky-700 dark:text-sky-300">
                          {toFaDigits(pct)}٪
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                          className="h-full rounded-full bg-gradient-to-l from-sky-500 to-teal-400"
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {g.category} ·{' '}
                        {remain > 0
                          ? `${formatNumberFa(remain)} روز باقی‌مانده`
                          : remain === 0
                          ? 'مهلت امروز'
                          : 'مهلت گذشته'}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className="glass-panel rounded-[26px] p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRing className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  یادآوری‌های فعال
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('reminders')}
                className="text-xs font-semibold text-sky-700 hover:underline dark:text-sky-300"
              >
                همه
              </button>
            </div>
            <div className="mt-3 divide-y divide-slate-900/8 dark:divide-white/8">
              {activeReminders.length === 0 ? (
                <p className="py-2 text-xs text-slate-500 dark:text-slate-400">
                  یادآوری فعالی تنظیم نشده است.
                </p>
              ) : (
                activeReminders.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="truncate text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100">
                      {r.title}
                    </span>
                    <span className="shrink-0 font-num text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {toFaDigits(r.time)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
