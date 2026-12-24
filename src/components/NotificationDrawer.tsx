import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, CheckCircle2, Sparkles, X } from 'lucide-react';
import type { AppNotification } from '../types/app';
import { formatTimeRelativeFa } from '../utils/persian';

interface NotificationDrawerProps {
  open: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}

export function NotificationDrawer({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
}: NotificationDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-label="مرکز اعلان‌ها"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: -360, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -360, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="glass-panel-elevated relative z-10 flex h-full w-full max-w-sm flex-col p-5"
          >
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-900/10 dark:border-white/10">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">اعلان‌ها</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن اعلان‌ها"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-white/50 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-semibold">
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-sky-700 hover:underline dark:text-sky-300"
              >
                علامت همه به‌عنوان خوانده‌شده
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="text-rose-600 hover:underline dark:text-rose-400"
              >
                پاک‌سازی
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pl-1">
              {notifications.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
                  همه چیز آرام است. اعلانی وجود ندارد.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex gap-3 rounded-2xl p-3.5 text-xs ${
                      n.read
                        ? 'bg-white/35 dark:bg-white/5'
                        : 'bg-sky-500/14 ring-1 ring-sky-500/25 dark:bg-sky-500/20'
                    }`}
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/60 dark:bg-white/10">
                      {n.kind === 'reminder' ? (
                        <BellRing className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                      ) : n.kind === 'milestone' ? (
                        <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-300" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-sky-600 dark:text-sky-300" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate font-semibold text-slate-900 dark:text-white">
                          {n.title}
                        </p>
                        <span className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">
                          {formatTimeRelativeFa(n.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{n.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
