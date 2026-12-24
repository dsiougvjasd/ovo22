import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { QuickAddKind, Transaction } from '../types/app';
import {
  formatCompactToman,
  formatPersianShortDate,
  formatToman,
  getTodayISO,
  getWeekDays,
  toFaDigits,
} from '../utils/persian';
import { AnimatedNumber } from './AnimatedNumber';

interface FinanceViewProps {
  transactions: Transaction[];
  theme: 'light' | 'dark';
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  onOpenQuickAdd: (kind: QuickAddKind, presetDate?: string) => void;
}

const PIE_COLORS = ['#0284c7', '#14b8a6', '#f59e0b', '#e11d48', '#6366f1', '#0ea5e9', '#64748b'];

export function FinanceView({
  transactions,
  theme,
  onEditTransaction,
  onDeleteTransaction,
  onOpenQuickAdd,
}: FinanceViewProps) {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [search, setSearch] = useState('');
  const todayISO = getTodayISO();

  const totalIncome = useMemo(
    () => transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const totalExpense = useMemo(
    () => transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const balance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome === 0 ? 0 : Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100));

  const weekDays = useMemo(() => getWeekDays(0), []);
  const weeklyFinanceData = useMemo(() => {
    return weekDays.map((d) => {
      const dayTx = transactions.filter((t) => t.date === d.iso);
      return {
        name: d.name,
        fullLabel: d.fullLabel,
        income: dayTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: dayTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      };
    });
  }, [weekDays, transactions]);

  const expenseCategories = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
      });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const filteredTx = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((t) => (filterType === 'all' ? true : t.type === filterType))
      .filter((t) =>
        !q ? true : t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      )
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [transactions, filterType, search]);

  const tickColor = theme === 'dark' ? '#cbd5e1' : '#334155';
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';

  return (
    <div className="space-y-5 pb-28">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            مدیریت مالی
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            پیگیری درآمدها، هزینه‌های روزانه و تحلیل دسته‌بندی‌ها
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onOpenQuickAdd('income', todayISO)}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-teal-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>درآمد</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onOpenQuickAdd('expense', todayISO)}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-rose-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>هزینه</span>
          </motion.button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel glass-specular rounded-[24px] p-5"
        >
          <span className="text-xs text-slate-500 dark:text-slate-400">موجودی خالص</span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={balance}
              className={`text-2xl font-bold ${
                balance >= 0
                  ? 'text-slate-900 dark:text-white'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">تومان</span>
          </div>
          <p className="mt-1.5 text-xs text-sky-700 dark:text-sky-300 font-num">
            نرخ پس‌انداز: {toFaDigits(savingsRate)}٪
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-panel rounded-[24px] p-5"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>کل درآمد</span>
            <ArrowDownLeft className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={totalIncome}
              className="text-2xl font-bold text-teal-700 dark:text-teal-300"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">تومان</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-num">
            {toFaDigits(transactions.filter((t) => t.type === 'income').length)} تراکنش
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel rounded-[24px] p-5"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>کل هزینه</span>
            <ArrowUpRight className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={totalExpense}
              className="text-2xl font-bold text-rose-700 dark:text-rose-300"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">تومان</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-num">
            {toFaDigits(transactions.filter((t) => t.type === 'expense').length)} تراکنش
          </p>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-panel rounded-[26px] p-5 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            مقایسه درآمد و هزینه هفته (شنبه تا جمعه)
          </h2>
          <div className="mt-4 h-[230px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={weeklyFinanceData} margin={{ top: 10, right: 6, left: -10, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: 'Vazirmatn' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactToman(v)}
                  tick={{ fill: tickColor, fontSize: 10, fontFamily: 'Vazirmatn' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.05)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as (typeof weeklyFinanceData)[number];
                    return (
                      <div className="glass-panel-elevated rounded-2xl px-3.5 py-2.5 text-right text-xs">
                        <p className="font-bold text-slate-900 dark:text-white">{item.fullLabel}</p>
                        <p className="mt-1 text-teal-600 dark:text-teal-300 font-num">
                          درآمد: {formatToman(item.income)}
                        </p>
                        <p className="text-rose-600 dark:text-rose-300 font-num">
                          هزینه: {formatToman(item.expense)}
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="income" name="درآمد" fill="#14b8a6" radius={[8, 8, 2, 2]} maxBarSize={24} />
                <Bar dataKey="expense" name="هزینه" fill="#e11d48" radius={[8, 8, 2, 2]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-[26px] p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            سهم دسته‌بندی هزینه‌ها
          </h2>
          {expenseCategories.length === 0 ? (
            <div className="flex h-[220px] items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              هنوز هزینه‌ای ثبت نشده است.
            </div>
          ) : (
            <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
              <div className="h-[190px] w-[190px] shrink-0" dir="ltr">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {expenseCategories.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload as { name: string; value: number };
                        return (
                          <div className="glass-panel-elevated rounded-xl px-3 py-2 text-right text-xs">
                            <p className="font-semibold text-slate-900 dark:text-white">{d.name}</p>
                            <p className="text-rose-600 dark:text-rose-300 font-num">
                              {formatToman(d.value)}
                            </p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-2 text-xs">
                {expenseCategories.slice(0, 5).map((cat, idx) => {
                  const pct = totalExpense === 0 ? 0 : Math.round((cat.value / totalExpense) * 100);
                  return (
                    <li key={cat.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-200">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                        />
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="font-num font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                        {toFaDigits(pct)}٪
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="glass-panel rounded-[26px] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            دفتر تراکنش‌ها
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-52">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="جستجو..."
                className="glass-input h-9 w-full rounded-xl pr-9 pl-3 text-xs"
              />
            </div>

            <div className="glass-subtle inline-flex rounded-xl p-1">
              {([
                { id: 'all', label: 'همه' },
                { id: 'income', label: 'درآمد' },
                { id: 'expense', label: 'هزینه' },
              ] as const).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterType(f.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    filterType === f.id
                      ? 'bg-white/80 text-slate-900 shadow-sm dark:bg-white/18 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTx.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            تراکنشی در این بازه یافت نشد.
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-900/8 dark:divide-white/8">
            <AnimatePresence initial={false}>
              {filteredTx.map((tr) => (
                <motion.li
                  key={tr.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 18 }}
                  className="flex items-center gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      tr.type === 'income'
                        ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300'
                        : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                    }`}
                  >
                    {tr.type === 'income' ? (
                      <ArrowDownLeft className="h-5 w-5" />
                    ) : (
                      <ArrowUpRight className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {tr.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {tr.category} · {formatPersianShortDate(tr.date)}
                      {tr.note ? ` · ${tr.note}` : ''}
                    </p>
                  </div>

                  <div className="text-left shrink-0">
                    <p
                      className={`font-num text-sm font-bold ${
                        tr.type === 'income'
                          ? 'text-teal-700 dark:text-teal-300'
                          : 'text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {tr.type === 'income' ? '+' : '−'} {formatToman(tr.amount)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tr)}
                      aria-label="ویرایش تراکنش"
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-sky-500/12 hover:text-sky-700 dark:hover:text-sky-300"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(tr.id)}
                      aria-label="حذف تراکنش"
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
      </div>
    </div>
  );
}
