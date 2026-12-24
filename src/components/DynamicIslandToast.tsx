import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, CheckCircle2, Sparkles, X } from 'lucide-react';
import type { ToastPayload } from '../hooks/useAppStore';

interface DynamicIslandToastProps {
  toast: ToastPayload | null;
  onDismiss: () => void;
}

export function DynamicIslandToast({ toast, onDismiss }: DynamicIslandToastProps) {
  return (
    <div className="pointer-events-none fixed top-3 inset-x-0 z-[70] flex justify-center px-4">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -28, scale: 0.84 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -22, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-auto flex max-w-md w-full items-center gap-3 rounded-[26px] border border-white/25 bg-slate-950/90 px-4 py-3 text-white shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-white/12 text-sky-300">
              {toast.kind === 'reminder' ? (
                <BellRing className="h-4.5 w-4.5 text-amber-300" />
              ) : toast.kind === 'milestone' ? (
                <Sparkles className="h-4.5 w-4.5 text-teal-300" />
              ) : (
                <CheckCircle2 className="h-4.5 w-4.5 text-sky-300" />
              )}
            </div>
            <div className="min-w-0 flex-1 text-right">
              <p className="truncate text-sm font-semibold text-white">{toast.title}</p>
              <p className="truncate text-xs text-slate-300">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="بستن اعلان"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/12 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
