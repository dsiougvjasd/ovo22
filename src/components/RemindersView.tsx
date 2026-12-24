import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BellRing,
  Download,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppNotification, QuickAddKind, Reminder } from '../types/app';
import {
  formatPersianDate,
  formatTimeRelativeFa,
  REPEAT_LABELS,
  toFaDigits,
} from '../utils/persian';
import { PWAInstallButton } from './PWAInstallButton';

interface RemindersViewProps {
  reminders: Reminder[];
  notifications: AppNotification[];
  notificationPermission: NotificationPermission;
  onRequestPermission: () => void;
  onTestNotification: () => void;
  onToggleReminder: (id: string) => void;
  onEditReminder: (rem: Reminder) => void;
  onDeleteReminder: (id: string) => void;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
  onOpenQuickAdd: (kind: QuickAddKind) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onClearAllData: () => void;
}

export function RemindersView({
  reminders,
  notifications,
  notificationPermission,
  onRequestPermission,
  onTestNotification,
  onToggleReminder,
  onEditReminder,
  onDeleteReminder,
  onMarkAllRead,
  onClearNotifications,
  onOpenQuickAdd,
  onExportData,
  onImportData,
  onClearAllData,
}: RemindersViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-5 pb-28">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            یادآوری و اعلان‌ها
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            زمان‌بندی هشدارها، اعلان مرورگر و پشتیبان‌گیری محلی داده‌ها
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => onOpenQuickAdd('reminder')}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-sky-700 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>یادآوری جدید</span>
        </motion.button>
      </div>

      {/* Browser notification control card */}
      <section className="glass-panel glass-specular flex flex-col gap-4 rounded-[26px] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-300">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              اعلان‌های هوشمند مرورگر
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              وضعیت فعلی:{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {notificationPermission === 'granted'
                  ? 'فعال'
                  : notificationPermission === 'denied'
                  ? 'مسدود در مرورگر (اعلان درون‌برنامه‌ای فعال است)'
                  : 'نیاز به تأیید'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {notificationPermission !== 'granted' && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onRequestPermission}
              className="flex h-10 items-center gap-1.5 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>فعال‌سازی اعلان</span>
            </motion.button>
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={onTestNotification}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-white/65 px-4 text-xs font-semibold text-slate-800 hover:bg-white/90 dark:bg-white/12 dark:text-white dark:hover:bg-white/20 whitespace-nowrap"
          >
            <span>آزمایش نوتیفیکیشن</span>
          </motion.button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Scheduled Reminders */}
        <section className="glass-panel rounded-[26px] p-5 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            فهرست یادآوری‌ها
          </h2>

          {reminders.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              هنوز یادآوری‌ای تنظیم نشده است.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-900/8 dark:divide-white/8">
              <AnimatePresence initial={false}>
                {reminders.map((r) => (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 18 }}
                    className="flex items-center gap-3 py-3.5 first:pt-1 last:pb-1"
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          r.enabled
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {r.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-num font-semibold">{toFaDigits(r.time)}</span>
                        {' · '}
                        {REPEAT_LABELS[r.repeat]}
                        {r.repeat === 'once' ? ` · ${formatPersianDate(r.date)}` : ''}
                        {r.note ? ` · ${r.note}` : ''}
                      </p>
                    </div>

                    {/* iOS 27 spring toggle switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.enabled}
                      aria-label={r.enabled ? 'غیرفعال‌سازی یادآوری' : 'فعال‌سازی یادآوری'}
                      onClick={() => onToggleReminder(r.id)}
                      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                        r.enabled ? 'bg-teal-500' : 'bg-slate-300 dark:bg-white/18'
                      }`}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                        className={`h-6 w-6 rounded-full bg-white shadow-md ${
                          r.enabled ? 'mr-auto' : 'ml-auto'
                        }`}
                      />
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditReminder(r)}
                        aria-label="ویرایش یادآوری"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-sky-500/12 hover:text-sky-700 dark:hover:text-sky-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReminder(r.id)}
                        aria-label="حذف یادآوری"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/12 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </section>

        {/* Recent Notifications & Data Backup */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <section className="glass-panel rounded-[26px] p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                تاریخچه اعلان‌ها
              </h2>
              <div className="flex items-center gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-sky-700 hover:underline dark:text-sky-300"
                >
                  خواندن همه
                </button>
                <span className="text-slate-300 dark:text-slate-600">·</span>
                <button
                  type="button"
                  onClick={onClearNotifications}
                  className="text-rose-600 hover:underline dark:text-rose-400"
                >
                  پاک‌سازی
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                اعلانی در تاریخچه وجود ندارد.
              </p>
            ) : (
              <ul className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pl-1">
                {notifications.slice(0, 12).map((n) => (
                  <li
                    key={n.id}
                    className={`rounded-2xl p-3 text-xs ${
                      n.read
                        ? 'bg-white/30 dark:bg-white/5'
                        : 'bg-sky-500/12 dark:bg-sky-500/18'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {n.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">
                        {formatTimeRelativeFa(n.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{n.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="glass-panel rounded-[26px] p-5">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              مدیریت و پشتیبان داده‌ها
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              اطلاعات شما به‌صورت خودکار در حافظه همین مرورگر ذخیره می‌شود.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <PWAInstallButton variant="card" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onExportData}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white/65 px-3 text-xs font-semibold text-slate-800 hover:bg-white/90 dark:bg-white/10 dark:text-white dark:hover:bg-white/18"
              >
                <Download className="h-3.5 w-3.5" />
                <span>خروجی پشتیبان</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white/65 px-3 text-xs font-semibold text-slate-800 hover:bg-white/90 dark:bg-white/10 dark:text-white dark:hover:bg-white/18"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>بازیابی فایل</span>
              </button>
              <button
                type="button"
                onClick={onClearAllData}
                className="col-span-2 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-rose-500/12 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-500/20 dark:bg-rose-500/18 dark:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>پاک‌سازی همه اطلاعات</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportData(file);
                e.target.value = '';
              }}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
