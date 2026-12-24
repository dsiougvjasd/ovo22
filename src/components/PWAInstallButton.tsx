import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export function PWAInstallButton({ variant = 'compact' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={handleClick}
          aria-label="نصب اپلیکیشن روی گوشی"
          title="افزودن به صفحه اصلی"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-white/60 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Download className="h-5 w-5" />
        </motion.button>
      ) : (
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={handleClick}
          className="flex h-10 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-sky-700 dark:bg-sky-500 dark:text-slate-950 whitespace-nowrap"
        >
          <Smartphone className="h-4 w-4" />
          <span>{isInstallable ? 'نصب اپلیکیشن ovo' : 'افزودن به صفحه گوشی'}</span>
        </motion.button>
      )}

      <AnimatePresence>
        {showGuide && (
          <div
            className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="راهنمای نصب اپلیکیشن"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGuide(false)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className="glass-panel-elevated relative z-10 w-full max-w-sm rounded-t-[28px] p-5 sm:rounded-[28px] sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  افزودن ovo به صفحه اصلی
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="بستن"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-white/50 dark:text-slate-300 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {isIOS ? (
                <div className="mt-4 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-6">
                  <div className="flex items-center gap-3 rounded-2xl bg-white/45 p-3 dark:bg-white/8">
                    <Share className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                    <span>
                      ۱. در نوار پایین Safari روی دکمه <strong>Share (اشتراک‌گذاری)</strong> بزنید.
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-white/45 p-3 dark:bg-white/8">
                    <PlusSquare className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" />
                    <span>
                      ۲. گزینه <strong>Add to Home Screen</strong> را انتخاب کنید و روی Add بزنید.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-6">
                  <div className="rounded-2xl bg-white/45 p-3 dark:bg-white/8">
                    در مرورگر Chrome یا Edge، از منوی سه‌نقطه بالا گزینه{' '}
                    <strong>Install app / افزودن به صفحه اصلی</strong> را بزنید تا آیکون ovo مثل اپلیکیشن بومی روی گوشی یا دسکتاپ اضافه شود.
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 h-11 w-full rounded-xl bg-sky-600 text-xs sm:text-sm font-semibold text-white hover:bg-sky-700"
              >
                متوجه شدم
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/90 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md whitespace-nowrap">
      <WifiOff className="h-3.5 w-3.5" />
      <span>حالت آفلاین · داده‌ها در مرورگر ذخیره می‌شوند</span>
    </div>
  );
}
