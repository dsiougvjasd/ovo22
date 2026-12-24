import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRightCircle,
  CalendarDays,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { DailyTask, FutureTask, Priority, QuickAddKind } from '../types/app';
import {
  daysUntil,
  formatNumberFa,
  formatPersianDate,
  getTodayISO,
  getWeekDays,
  PRIORITY_LABELS,
  TASK_CATEGORIES,
  toFaDigits,
} from '../utils/persian';

interface TasksViewProps {
  dailyTasks: DailyTask[];
  futureTasks: FutureTask[];
  selectedDayISO: string;
  onSelectDayISO: (iso: string) => void;
  onToggleDaily: (id: string) => void;
  onEditDaily: (task: DailyTask) => void;
  onDeleteDaily: (id: string) => void;
  onAddDailyQuick: (task: Omit<DailyTask, 'id' | 'createdAt'>) => void;
  onToggleFuture: (id: string) => void;
  onEditFuture: (task: FutureTask) => void;
  onDeleteFuture: (id: string) => void;
  onMoveFutureToToday: (id: string) => void;
  onOpenQuickAdd: (kind: QuickAddKind, presetDate?: string) => void;
}

export function TasksView({
  dailyTasks,
  futureTasks,
  selectedDayISO,
  onSelectDayISO,
  onToggleDaily,
  onEditDaily,
  onDeleteDaily,
  onAddDailyQuick,
  onToggleFuture,
  onEditFuture,
  onDeleteFuture,
  onMoveFutureToToday,
  onOpenQuickAdd,
}: TasksViewProps) {
  const [section, setSection] = useState<'daily' | 'future'>('daily');
  const [statusFilter, setStatusFilter] = useState<'all' | 'undone' | 'done'>('all');
  const [search, setSearch] = useState('');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<Priority>('medium');

  const todayISO = getTodayISO();
  const weekDays = useMemo(() => getWeekDays(0), []);

  const dayStats = useMemo(() => {
    return weekDays.map((d) => {
      const list = dailyTasks.filter((t) => t.date === d.iso);
      const done = list.filter((t) => t.completed).length;
      const pct = list.length === 0 ? 0 : Math.round((done / list.length) * 100);
      return { ...d, total: list.length, done, pct };
    });
  }, [weekDays, dailyTasks]);

  const selectedDayInfo = dayStats.find((d) => d.iso === selectedDayISO);

  const filteredDaily = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dailyTasks
      .filter((t) => t.date === selectedDayISO)
      .filter((t) =>
        statusFilter === 'all' ? true : statusFilter === 'done' ? t.completed : !t.completed
      )
      .filter((t) =>
        !q ? true : t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      )
      .sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [dailyTasks, selectedDayISO, statusFilter, search]);

  const filteredFuture = useMemo(() => {
    const q = search.trim().toLowerCase();
    return futureTasks
      .filter((t) =>
        statusFilter === 'all' ? true : statusFilter === 'done' ? t.completed : !t.completed
      )
      .filter((t) =>
        !q ? true : t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
        return a.targetDate.localeCompare(b.targetDate);
      });
  }, [futureTasks, statusFilter, search]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title) return;
    onAddDailyQuick({
      title,
      date: selectedDayISO,
      category: TASK_CATEGORIES[0],
      priority: quickPriority,
      completed: false,
    });
    setQuickTitle('');
  };

  return (
    <div className="space-y-5 pb-28">
      {/* Header & Main Segmented Switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            مدیریت کارها
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            کارهای روزانه (شنبه تا جمعه) و برنامه‌های آینده را یکجا کنترل کنید
          </p>
        </div>

        <div className="glass-subtle inline-flex rounded-2xl p-1 self-start sm:self-auto">
          {([
            { id: 'daily', label: 'کارهای هفتگی' },
            { id: 'future', label: 'کارهای آینده' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`relative rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                section === tab.id
                  ? 'text-sky-800 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {section === tab.id && (
                <motion.span
                  layoutId="tasks-section-lens"
                  transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                  className="glass-lens absolute inset-0 rounded-xl"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Saturday-to-Friday Day Selector Strip */}
      {section === 'daily' && (
        <div className="glass-panel rounded-[26px] p-3 sm:p-4">
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {dayStats.map((day) => {
              const active = day.iso === selectedDayISO;
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => onSelectDayISO(day.iso)}
                  className={`relative flex flex-col items-center rounded-2xl py-2.5 px-1 transition-colors ${
                    active
                      ? 'text-sky-800 dark:text-white'
                      : 'text-slate-600 hover:bg-white/40 dark:text-slate-300 dark:hover:bg-white/8'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="selected-week-day-lens"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="glass-lens absolute inset-0 rounded-2xl"
                    />
                  )}
                  <span className="relative z-10 text-[10px] sm:text-xs font-medium whitespace-nowrap">
                    <span className="sm:hidden">{day.shortName}</span>
                    <span className="hidden sm:inline">{day.name}</span>
                  </span>
                  <span className="relative z-10 mt-1 text-sm sm:text-base font-bold font-num">
                    {day.dayNumberFa}
                  </span>
                  <span
                    className={`relative z-10 mt-1 text-[10px] font-num font-semibold ${
                      active
                        ? 'text-sky-700 dark:text-sky-200'
                        : day.pct === 100
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {toFaDigits(day.pct)}٪
                  </span>
                </button>
              );
            })}
          </div>
          {selectedDayInfo && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/8 pt-3 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
              <span className="font-medium">{selectedDayInfo.fullLabel}</span>
              <span className="font-num">
                {toFaDigits(selectedDayInfo.done)} انجام‌شده ·{' '}
                {toFaDigits(selectedDayInfo.total - selectedDayInfo.done)} باقی‌مانده
              </span>
            </div>
          )}
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی عنوان یا دسته‌بندی..."
            className="glass-input h-10 w-full rounded-xl pr-10 pl-3 text-xs sm:text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="glass-subtle inline-flex rounded-xl p-1">
            {([
              { id: 'all', label: 'همه' },
              { id: 'undone', label: 'انجام‌نشده' },
              { id: 'done', label: 'انجام‌شده' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === f.id
                    ? 'bg-white/80 text-slate-900 shadow-sm dark:bg-white/18 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {section === 'future' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => onOpenQuickAdd('future-task')}
              className="flex h-10 items-center gap-1 rounded-xl bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>کار آینده</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Inline Quick Add Bar for Daily Tasks */}
      {section === 'daily' && (
        <form onSubmit={handleQuickAdd} className="glass-panel flex flex-col gap-2.5 rounded-2xl p-3 sm:flex-row sm:items-center">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="افزودن سریع کار برای این روز..."
            className="glass-input h-10 flex-1 rounded-xl px-3.5 text-sm"
          />
          <div className="flex items-center gap-2">
            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as Priority)}
              aria-label="اولویت"
              className="glass-input h-10 rounded-xl px-3 text-xs font-medium"
            >
              <option value="high">فوری</option>
              <option value="medium">متوسط</option>
              <option value="low">عادی</option>
            </select>
            <motion.button
              type="submit"
              whileTap={{ scale: 0.94 }}
              className="flex h-10 items-center gap-1 rounded-xl bg-sky-600 px-4 text-xs sm:text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>افزودن</span>
            </motion.button>
          </div>
        </form>
      )}

      {/* Task List */}
      <div className="glass-panel rounded-[26px] p-4 sm:p-5">
        <AnimatePresence mode="wait">
          {section === 'daily' ? (
            <motion.div
              key={`daily-${selectedDayISO}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {filteredDaily.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    هیچ کاری در این فیلتر برای این روز ثبت نشده است.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenQuickAdd('daily-task', selectedDayISO)}
                    className="mt-3 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    ثبت کار با جزئیات
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-900/8 dark:divide-white/8">
                  <AnimatePresence initial={false}>
                    {filteredDaily.map((task) => (
                      <motion.li
                        key={task.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 18 }}
                        className="group flex items-center gap-3 py-3.5 first:pt-1 last:pb-1"
                      >
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.85 }}
                          onClick={() => onToggleDaily(task.id)}
                          aria-label={task.completed ? 'انجام‌نشده' : 'انجام شد'}
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                            task.completed
                              ? 'border-teal-500 bg-teal-500 text-white shadow-sm shadow-teal-500/30'
                              : 'border-slate-400/70 bg-white/40 hover:border-sky-500 dark:border-slate-500 dark:bg-white/5'
                          }`}
                        >
                          {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </motion.button>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-medium transition-colors ${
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
                            {task.note ? ` · ${task.note}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditDaily(task)}
                            aria-label="ویرایش کار"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-sky-500/12 hover:text-sky-700 dark:hover:text-sky-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDaily(task.id)}
                            aria-label="حذف کار"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="future-list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {filteredFuture.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    هنوز کاری برای آینده ثبت نشده است.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenQuickAdd('future-task')}
                    className="mt-3 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    افزودن برنامه آینده
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-900/8 dark:divide-white/8">
                  <AnimatePresence initial={false}>
                    {filteredFuture.map((task) => {
                      const remain = daysUntil(task.targetDate);
                      return (
                        <motion.li
                          key={task.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 18 }}
                          className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center first:pt-1 last:pb-1"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.85 }}
                              onClick={() => onToggleFuture(task.id)}
                              aria-label={task.completed ? 'انجام‌نشده' : 'انجام شد'}
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all ${
                                task.completed
                                  ? 'border-teal-500 bg-teal-500 text-white'
                                  : 'border-slate-400/70 bg-white/40 hover:border-sky-500 dark:border-slate-500 dark:bg-white/5'
                              }`}
                            >
                              {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                            </motion.button>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-semibold ${
                                  task.completed
                                    ? 'text-slate-400 line-through dark:text-slate-500'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {task.title}
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <CalendarDays className="h-3.5 w-3.5 inline" />
                                <span>{formatPersianDate(task.targetDate)}</span>
                                <span>·</span>
                                <span>
                                  {remain > 0
                                    ? `${formatNumberFa(remain)} روز دیگر`
                                    : remain === 0
                                    ? 'امروز'
                                    : `${formatNumberFa(Math.abs(remain))} روز گذشته`}
                                </span>
                                <span>·</span>
                                <span>{task.category}</span>
                                <span>·</span>
                                <span>{PRIORITY_LABELS[task.priority]}</span>
                              </p>
                              {task.note && (
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                  {task.note}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                            {task.targetDate !== todayISO && (
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.93 }}
                                onClick={() => onMoveFutureToToday(task.id)}
                                className="flex h-9 items-center gap-1 rounded-xl bg-sky-500/12 px-3 text-xs font-semibold text-sky-700 hover:bg-sky-500/20 dark:bg-sky-500/20 dark:text-sky-200 whitespace-nowrap"
                              >
                                <ArrowRightCircle className="h-3.5 w-3.5" />
                                <span>انتقال به امروز</span>
                              </motion.button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditFuture(task)}
                              aria-label="ویرایش کار آینده"
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-sky-500/12 hover:text-sky-700 dark:hover:text-sky-300"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteFuture(task.id)}
                              aria-label="حذف"
                              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
