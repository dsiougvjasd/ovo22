import { motion } from 'framer-motion';
import { CheckSquare, Home, Plus, Target, Wallet } from 'lucide-react';
import type { TabId } from '../types/app';

interface BottomDockProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  onOpenQuickAdd: () => void;
  undoneTodayCount: number;
}

const LEFT_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'امروز', icon: Home },
  { id: 'tasks', label: 'کارها', icon: CheckSquare },
];

const RIGHT_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'finance', label: 'مالی', icon: Wallet },
  { id: 'goals', label: 'هدف‌ها', icon: Target },
];

export function BottomDock({
  activeTab,
  onChangeTab,
  onOpenQuickAdd,
  undoneTodayCount,
}: BottomDockProps) {
  const renderTab = (item: { id: TabId; label: string; icon: typeof Home }) => {
    const isActive = activeTab === item.id;
    const Icon = item.icon;
    const showCount = item.id === 'tasks' && undoneTodayCount > 0;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onChangeTab(item.id)}
        className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-[22px] px-1 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          isActive
            ? 'text-sky-700 dark:text-sky-200'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="ios27-dock-lens"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="glass-lens absolute inset-0 rounded-[22px]"
          />
        )}

        <motion.div
          animate={{ scale: isActive ? 1.12 : 1, y: isActive ? -1 : 0 }}
          transition={{ type: 'spring', stiffness: 460, damping: 24 }}
          className="relative z-10 flex items-center justify-center"
        >
          <Icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.3 : 1.9} />
          {showCount && (
            <span className="absolute -top-1.5 -left-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-600 px-1 text-[9px] font-bold text-white shadow-sm font-num dark:bg-sky-400 dark:text-slate-950">
              {undoneTodayCount > 9 ? '۹+' : undoneTodayCount.toLocaleString('fa-IR')}
            </span>
          )}
        </motion.div>

        <span
          className={`relative z-10 mt-1 text-[11px] leading-none whitespace-nowrap ${
            isActive ? 'font-semibold' : 'font-medium'
          }`}
        >
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-safe-dock"
    >
      <div className="glass-dock pointer-events-auto relative grid w-full max-w-[520px] grid-cols-5 items-center gap-1 rounded-[28px] p-1.5">
        {LEFT_ITEMS.map(renderTab)}

        {/* Center primary Quick Add button */}
        <div className="flex items-center justify-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            onClick={onOpenQuickAdd}
            aria-label="ثبت جدید"
            className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-500 text-white shadow-lg shadow-sky-600/35 ring-1 ring-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Plus className="h-6 w-6 stroke-[2.6]" />
          </motion.button>
        </div>

        {RIGHT_ITEMS.map(renderTab)}
      </div>
    </nav>
  );
}
