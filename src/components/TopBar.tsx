import { motion } from 'framer-motion';
import { Bell, Moon, Sun } from 'lucide-react';
import { formatPersianFullToday } from '../utils/persian';
import { OwlLogo } from './OwlLogo';

interface TopBarProps {
  theme: 'light' | 'dark';
  unreadCount: number;
  activeRemindersCount: number;
  isRemindersActive: boolean;
  onToggleTheme: () => void;
  onOpenNotifications: () => void;
  onOpenReminders: () => void;
  onGoHome: () => void;
}

export function TopBar({
  theme,
  unreadCount,
  onToggleTheme,
  onOpenNotifications,
  onGoHome,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 w-full px-3 pt-3 sm:px-6 lg:px-8">
      <div className="glass-panel mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-2xl px-3.5 sm:h-16 sm:rounded-[22px] sm:px-6">
        {/* Zone 1: ovo brand with minimalist Owl logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          aria-label="صفحه اصلی ovo"
        >
          <OwlLogo className="h-9 w-9" />
          <span
            dir="ltr"
            className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            ovo
          </span>
        </button>

        {/* Zone 2: Concise Persian date indicator */}
        <p className="hidden md:block text-sm font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
          {formatPersianFullToday()}
        </p>

        {/* Zone 3: Notifications, Theme toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenNotifications}
            aria-label="مرکز اعلان‌ها"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-300" /> : <Moon className="h-5 w-5" />}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
