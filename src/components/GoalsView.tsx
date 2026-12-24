import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarRange, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Goal, QuickAddKind } from '../types/app';
import {
  daysUntil,
  formatNumberFa,
  formatPersianDate,
  toFaDigits,
} from '../utils/persian';

interface GoalsViewProps {
  goals: Goal[];
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onAddMilestone: (goalId: string, title: string) => void;
  onEditGoal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
  onOpenQuickAdd: (kind: QuickAddKind) => void;
}

const ACCENT_BAR: Record<Goal['colorAccent'], string> = {
  sky: 'from-sky-500 to-cyan-400',
  teal: 'from-teal-500 to-emerald-400',
  indigo: 'from-indigo-500 to-sky-400',
  amber: 'from-amber-500 to-orange-400',
  rose: 'from-rose-500 to-pink-400',
};

export function GoalsView({
  goals,
  onToggleMilestone,
  onAddMilestone,
  onEditGoal,
  onDeleteGoal,
  onOpenQuickAdd,
}: GoalsViewProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [draftMilestones, setDraftMilestones] = useState<Record<string, string>>({});

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      const allDone = g.milestones.length > 0 && g.milestones.every((m) => m.completed);
      if (filter === 'active') return !allDone;
      if (filter === 'done') return allDone;
      return true;
    });
  }, [goals, filter]);

  const handleAddStep = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const val = (draftMilestones[goalId] ?? '').trim();
    if (!val) return;
    onAddMilestone(goalId, val);
    setDraftMilestones((prev) => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="space-y-5 pb-28">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            هدف‌ها و بازه زمانی
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            پیشرفت هر هدف با تکمیل مراحل آن به‌صورت خودکار محاسبه می‌شود
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="glass-subtle inline-flex rounded-xl p-1">
            {([
              { id: 'all', label: 'همه' },
              { id: 'active', label: 'فعال' },
              { id: 'done', label: 'تکمیل‌شده' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  filter === f.id
                    ? 'bg-white/80 text-slate-900 shadow-sm dark:bg-white/18 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onOpenQuickAdd('goal')}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>هدف جدید</span>
          </motion.button>
        </div>
      </div>

      {filteredGoals.length === 0 ? (
        <div className="glass-panel rounded-[26px] py-12 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            هنوز هدفی در این بخش وجود ندارد.
          </p>
          <button
            type="button"
            onClick={() => onOpenQuickAdd('goal')}
            className="mt-3 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
          >
            تعریف اولین هدف
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <AnimatePresence initial={false}>
            {filteredGoals.map((goal) => {
              const done = goal.milestones.filter((m) => m.completed).length;
              const total = goal.milestones.length;
              const pct = total === 0 ? 0 : Math.round((done / total) * 100);
              const remain = daysUntil(goal.endDate);

              return (
                <motion.article
                  key={goal.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-panel glass-specular flex flex-col rounded-[28px] p-5 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {goal.category}
                      </span>
                      <h2 className="mt-0.5 text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {goal.title}
                      </h2>
                      {goal.description && (
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {goal.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditGoal(goal)}
                        aria-label="ویرایش هدف"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-sky-500/12 hover:text-sky-700 dark:hover:text-sky-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(goal.id)}
                        aria-label="حذف هدف"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Timeframe & Progress */}
                  <div className="mt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <CalendarRange className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                        <span>
                          {formatPersianDate(goal.startDate)} تا {formatPersianDate(goal.endDate)}
                        </span>
                      </span>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {toFaDigits(pct)}٪
                      </span>
                    </div>

                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                        className={`h-full rounded-full bg-gradient-to-l ${ACCENT_BAR[goal.colorAccent]}`}
                      />
                    </div>

                    <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 font-num">
                      {toFaDigits(done)} از {toFaDigits(total)} مرحله ·{' '}
                      {remain > 0
                        ? `${formatNumberFa(remain)} روز تا پایان بازه`
                        : remain === 0
                        ? 'امروز آخرین روز است'
                        : 'بازه زمانی به پایان رسیده'}
                    </p>
                  </div>

                  {/* Milestones */}
                  <ul className="mt-4 flex-1 divide-y divide-slate-900/8 dark:divide-white/8">
                    {goal.milestones.map((m) => (
                      <li key={m.id} className="flex items-center gap-2.5 py-2.5">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.85 }}
                          onClick={() => onToggleMilestone(goal.id, m.id)}
                          aria-label={m.completed ? 'برگرداندن مرحله' : 'تکمیل مرحله'}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                            m.completed
                              ? 'border-teal-500 bg-teal-500 text-white'
                              : 'border-slate-400/70 bg-white/40 hover:border-sky-500 dark:border-slate-500 dark:bg-white/5'
                          }`}
                        >
                          {m.completed && <Check className="h-3 w-3 stroke-[3]" />}
                        </motion.button>
                        <span
                          className={`text-xs sm:text-sm ${
                            m.completed
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {m.title}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Add inline milestone */}
                  <form
                    onSubmit={(e) => handleAddStep(e, goal.id)}
                    className="mt-3 flex items-center gap-2 border-t border-slate-900/8 pt-3 dark:border-white/10"
                  >
                    <input
                      type="text"
                      value={draftMilestones[goal.id] ?? ''}
                      onChange={(e) =>
                        setDraftMilestones((prev) => ({ ...prev, [goal.id]: e.target.value }))
                      }
                      placeholder="افزودن مرحله جدید..."
                      className="glass-input h-9 flex-1 rounded-xl px-3 text-xs"
                    />
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.93 }}
                      className="flex h-9 items-center gap-1 rounded-xl bg-white/65 px-3 text-xs font-semibold text-slate-800 hover:bg-white/90 dark:bg-white/12 dark:text-white dark:hover:bg-white/20"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>افزودن</span>
                    </motion.button>
                  </form>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
