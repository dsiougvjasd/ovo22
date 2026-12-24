import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Trash2, X } from 'lucide-react';
import type {
  DailyTask,
  EditingTarget,
  FutureTask,
  Goal,
  GoalMilestone,
  Priority,
  QuickAddKind,
  Reminder,
  RepeatType,
  Transaction,
} from '../types/app';
import {
  addDaysISO,
  EXPENSE_CATEGORIES,
  generateId,
  getTodayISO,
  GOAL_CATEGORIES,
  INCOME_CATEGORIES,
  TASK_CATEGORIES,
} from '../utils/persian';

interface QuickAddSheetProps {
  open: boolean;
  initialKind: QuickAddKind;
  presetDate?: string;
  editingTarget?: EditingTarget | null;
  onClose: () => void;
  onAddDailyTask: (task: Omit<DailyTask, 'id' | 'createdAt'>) => void;
  onUpdateDailyTask: (id: string, patch: Partial<DailyTask>) => void;
  onAddFutureTask: (task: Omit<FutureTask, 'id' | 'createdAt'>) => void;
  onUpdateFutureTask: (id: string, patch: Partial<FutureTask>) => void;
  onAddTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  onUpdateTransaction: (id: string, patch: Partial<Transaction>) => void;
  onAddGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  onUpdateGoal: (id: string, patch: Partial<Goal>) => void;
  onAddReminder: (rem: Omit<Reminder, 'id' | 'createdAt'>) => void;
  onUpdateReminder: (id: string, patch: Partial<Reminder>) => void;
}

const KIND_TABS: { id: QuickAddKind; label: string }[] = [
  { id: 'daily-task', label: 'کار روزانه' },
  { id: 'future-task', label: 'کار آینده' },
  { id: 'expense', label: 'هزینه' },
  { id: 'income', label: 'درآمد' },
  { id: 'goal', label: 'هدف' },
  { id: 'reminder', label: 'یادآوری' },
];

export function QuickAddSheet({
  open,
  initialKind,
  presetDate,
  editingTarget = null,
  onClose,
  onAddDailyTask,
  onUpdateDailyTask,
  onAddFutureTask,
  onUpdateFutureTask,
  onAddTransaction,
  onUpdateTransaction,
  onAddGoal,
  onUpdateGoal,
  onAddReminder,
  onUpdateReminder,
}: QuickAddSheetProps) {
  const isEditing = Boolean(editingTarget);

  const [kind, setKind] = useState<QuickAddKind>(initialKind);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [endDate, setEndDate] = useState(addDaysISO(getTodayISO(), 30));
  const [time, setTime] = useState('09:00');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(TASK_CATEGORIES[0]);
  const [priority, setPriority] = useState<Priority>('medium');
  const [repeat, setRepeat] = useState<RepeatType>('daily');
  const [colorAccent, setColorAccent] = useState<Goal['colorAccent']>('sky');
  const [milestones, setMilestones] = useState<GoalMilestone[]>([
    { id: generateId(), title: '', completed: false },
  ]);

  useEffect(() => {
    if (!open) return;

    if (editingTarget) {
      setKind(editingTarget.kind);
      if (editingTarget.kind === 'daily-task') {
        const t = editingTarget.item;
        setTitle(t.title);
        setNote(t.note ?? '');
        setDate(t.date);
        setTime(t.time ?? '');
        setCategory(t.category);
        setPriority(t.priority);
      } else if (editingTarget.kind === 'future-task') {
        const t = editingTarget.item;
        setTitle(t.title);
        setNote(t.note ?? '');
        setDate(t.targetDate);
        setCategory(t.category);
        setPriority(t.priority);
      } else if (editingTarget.kind === 'expense' || editingTarget.kind === 'income') {
        const tr = editingTarget.item;
        setTitle(tr.title);
        setNote(tr.note ?? '');
        setDate(tr.date);
        setAmount(String(tr.amount));
        setCategory(tr.category);
      } else if (editingTarget.kind === 'goal') {
        const g = editingTarget.item;
        setTitle(g.title);
        setNote(g.description ?? '');
        setDate(g.startDate);
        setEndDate(g.endDate);
        setCategory(g.category);
        setColorAccent(g.colorAccent);
        setMilestones(
          g.milestones.length > 0
            ? g.milestones.map((m) => ({ ...m }))
            : [{ id: generateId(), title: '', completed: false }]
        );
      } else if (editingTarget.kind === 'reminder') {
        const r = editingTarget.item;
        setTitle(r.title);
        setNote(r.note ?? '');
        setDate(r.date);
        setTime(r.time);
        setRepeat(r.repeat);
      }
      return;
    }

    setKind(initialKind);
    setTitle('');
    setNote('');
    setAmount('');
    setDate(
      presetDate ||
        (initialKind === 'future-task' ? addDaysISO(getTodayISO(), 3) : getTodayISO())
    );
    setEndDate(addDaysISO(getTodayISO(), 30));
    setTime('09:00');
    setPriority('medium');
    setRepeat('daily');
    setColorAccent('sky');
    setMilestones([{ id: generateId(), title: '', completed: false }]);
    if (initialKind === 'expense') setCategory(EXPENSE_CATEGORIES[0]);
    else if (initialKind === 'income') setCategory(INCOME_CATEGORIES[0]);
    else if (initialKind === 'goal') setCategory(GOAL_CATEGORIES[0]);
    else setCategory(TASK_CATEGORIES[0]);
  }, [open, initialKind, presetDate, editingTarget]);

  const handleSwitchKind = (nextKind: QuickAddKind) => {
    setKind(nextKind);
    if (nextKind === 'expense') setCategory(EXPENSE_CATEGORIES[0]);
    else if (nextKind === 'income') setCategory(INCOME_CATEGORIES[0]);
    else if (nextKind === 'goal') setCategory(GOAL_CATEGORIES[0]);
    else setCategory(TASK_CATEGORIES[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    if (editingTarget) {
      if (editingTarget.kind === 'daily-task') {
        onUpdateDailyTask(editingTarget.item.id, {
          title: cleanTitle,
          note: note.trim() || undefined,
          date,
          time: time || undefined,
          category,
          priority,
        });
      } else if (editingTarget.kind === 'future-task') {
        onUpdateFutureTask(editingTarget.item.id, {
          title: cleanTitle,
          note: note.trim() || undefined,
          targetDate: date,
          category,
          priority,
        });
      } else if (editingTarget.kind === 'expense' || editingTarget.kind === 'income') {
        const numeric = Number(amount.replace(/[^\d]/g, ''));
        if (!numeric || numeric <= 0) return;
        onUpdateTransaction(editingTarget.item.id, {
          title: cleanTitle,
          amount: numeric,
          category,
          date,
          note: note.trim() || undefined,
        });
      } else if (editingTarget.kind === 'goal') {
        const cleanedSteps = milestones
          .map((m) => ({ ...m, title: m.title.trim() }))
          .filter((m) => m.title.length > 0);
        onUpdateGoal(editingTarget.item.id, {
          title: cleanTitle,
          description: note.trim() || undefined,
          category,
          startDate: date,
          endDate: endDate >= date ? endDate : addDaysISO(date, 14),
          colorAccent,
          milestones:
            cleanedSteps.length > 0
              ? cleanedSteps
              : [{ id: generateId(), title: 'شروع و گام اول', completed: false }],
        });
      } else if (editingTarget.kind === 'reminder') {
        onUpdateReminder(editingTarget.item.id, {
          title: cleanTitle,
          note: note.trim() || undefined,
          time: time || '09:00',
          date,
          repeat,
        });
      }
      onClose();
      return;
    }

    if (kind === 'daily-task') {
      onAddDailyTask({
        title: cleanTitle,
        note: note.trim() || undefined,
        date,
        time: time || undefined,
        category,
        priority,
        completed: false,
      });
    } else if (kind === 'future-task') {
      onAddFutureTask({
        title: cleanTitle,
        note: note.trim() || undefined,
        targetDate: date,
        category,
        priority,
        completed: false,
      });
    } else if (kind === 'expense' || kind === 'income') {
      const numeric = Number(amount.replace(/[^\d]/g, ''));
      if (!numeric || numeric <= 0) return;
      onAddTransaction({
        type: kind,
        title: cleanTitle,
        amount: numeric,
        category,
        date,
        note: note.trim() || undefined,
      });
    } else if (kind === 'goal') {
      const validSteps = milestones
        .map((m) => ({ ...m, title: m.title.trim() }))
        .filter((m) => m.title.length > 0);
      onAddGoal({
        title: cleanTitle,
        description: note.trim() || undefined,
        category,
        startDate: date,
        endDate: endDate >= date ? endDate : addDaysISO(date, 14),
        colorAccent,
        milestones:
          validSteps.length > 0
            ? validSteps
            : [{ id: generateId(), title: 'شروع و گام اول', completed: false }],
      });
    } else if (kind === 'reminder') {
      onAddReminder({
        title: cleanTitle,
        note: note.trim() || undefined,
        time: time || '09:00',
        date,
        repeat,
        enabled: true,
      });
    }

    onClose();
  };

  const categoryList =
    kind === 'expense'
      ? EXPENSE_CATEGORIES
      : kind === 'income'
      ? INCOME_CATEGORIES
      : kind === 'goal'
      ? GOAL_CATEGORIES
      : TASK_CATEGORIES;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEditing ? 'ویرایش مورد' : 'ثبت مورد جدید'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 64, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 48, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="glass-panel-elevated relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[30px] sm:rounded-[30px]"
          >
            <div className="mx-auto mt-2.5 h-1.5 w-11 rounded-full bg-slate-400/40 sm:hidden" />

            <div className="flex items-center justify-between px-5 pt-4 pb-3 sm:px-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {isEditing ? 'ویرایش' : 'ثبت جدید'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-white/50 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!isEditing && (
              <div className="overflow-x-auto px-5 pb-3 sm:px-6">
                <div className="glass-subtle inline-flex min-w-full gap-1 rounded-2xl p-1">
                  {KIND_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSwitchKind(t.id)}
                      className={`relative flex-1 rounded-xl px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                        kind === t.id
                          ? 'text-sky-800 dark:text-white'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {kind === t.id && (
                        <motion.span
                          layoutId="quick-add-kind-lens"
                          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                          className="glass-lens absolute inset-0 rounded-xl"
                        />
                      )}
                      <span className="relative z-10">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-5 pb-6 pt-1 sm:px-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  عنوان
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="عنوان را وارد کنید..."
                  className="glass-input h-11 w-full rounded-xl px-3.5 text-sm"
                />
              </div>

              {(kind === 'expense' || kind === 'income') && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    مبلغ (تومان)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="مثلاً 450000"
                    className="glass-input font-num h-11 w-full rounded-xl px-3.5 text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {kind === 'goal' ? 'تاریخ شروع' : 'تاریخ'}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="glass-input font-num h-11 w-full rounded-xl px-3 text-xs sm:text-sm"
                  />
                </div>

                {kind === 'goal' ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      تاریخ پایان
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      min={date}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="glass-input font-num h-11 w-full rounded-xl px-3 text-xs sm:text-sm"
                    />
                  </div>
                ) : kind === 'daily-task' || kind === 'reminder' ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      ساعت
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="glass-input font-num h-11 w-full rounded-xl px-3 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      دسته‌بندی
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="glass-input h-11 w-full rounded-xl px-3 text-sm"
                    >
                      {categoryList.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {(kind === 'daily-task' || kind === 'future-task' || kind === 'goal') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      دسته‌بندی
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="glass-input h-11 w-full rounded-xl px-3 text-sm"
                    >
                      {categoryList.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  {kind === 'goal' ? (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        رنگ نوار پیشرفت
                      </label>
                      <select
                        value={colorAccent}
                        onChange={(e) => setColorAccent(e.target.value as Goal['colorAccent'])}
                        className="glass-input h-11 w-full rounded-xl px-3 text-sm"
                      >
                        <option value="sky">آبی یخی</option>
                        <option value="teal">فیروزه‌ای</option>
                        <option value="indigo">نیلی</option>
                        <option value="amber">کهربایی</option>
                        <option value="rose">گلی</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                        اولویت
                      </label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Priority)}
                        className="glass-input h-11 w-full rounded-xl px-3 text-sm"
                      >
                        <option value="high">فوری</option>
                        <option value="medium">متوسط</option>
                        <option value="low">عادی</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              {kind === 'reminder' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    تکرار
                  </label>
                  <select
                    value={repeat}
                    onChange={(e) => setRepeat(e.target.value as RepeatType)}
                    className="glass-input h-11 w-full rounded-xl px-3 text-sm"
                  >
                    <option value="daily">روزانه</option>
                    <option value="weekly">هفتگی</option>
                    <option value="once">یک‌بار در تاریخ انتخابی</option>
                  </select>
                </div>
              )}

              {kind === 'goal' && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      مراحل رسیدن به هدف
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMilestones((prev) => [
                          ...prev,
                          { id: generateId(), title: '', completed: false },
                        ])
                      }
                      className="flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>مرحله جدید</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {milestones.map((m, idx) => (
                      <div key={m.id} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={m.title}
                          onChange={(e) =>
                            setMilestones((prev) =>
                              prev.map((val, i) =>
                                i === idx ? { ...val, title: e.target.value } : val
                              )
                            )
                          }
                          placeholder={`مرحله ${idx + 1}`}
                          className="glass-input h-10 flex-1 rounded-xl px-3 text-xs sm:text-sm"
                        />
                        {milestones.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setMilestones((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="حذف مرحله"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  یادداشت (اختیاری)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="توضیحات تکمیلی..."
                  className="glass-input w-full resize-none rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                className="flex h-12 w-full items-center justify-center rounded-2xl bg-sky-600 text-sm font-bold text-white shadow-lg shadow-sky-600/25 transition-colors hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                {isEditing ? 'ذخیره تغییرات' : 'ذخیره و افزودن به برنامه'}
              </motion.button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
