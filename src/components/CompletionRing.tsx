import { motion } from 'framer-motion';
import { AnimatedNumber } from './AnimatedNumber';
import { toFaDigits } from '../utils/persian';

interface CompletionRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export function CompletionRing({
  percentage,
  size = 152,
  strokeWidth = 12,
  label = 'تکمیل امروز',
  sublabel,
}: CompletionRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${toFaDigits(clamped)} درصد`}
    >
      <svg width={size} height={size} className="-rotate-90 drop-shadow-sm">
        <defs>
          <linearGradient id="liquidRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="55%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>

        {/* Glass track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-900/10 dark:stroke-white/12"
        />

        {/* Animated liquid arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#liquidRingGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: 'spring', stiffness: 90, damping: 18, mass: 0.9 }}
        />
      </svg>

      {/* Specular center readout */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="flex items-baseline gap-0.5 text-slate-900 dark:text-white">
          <AnimatedNumber
            value={clamped}
            className="text-3xl font-bold tracking-tight"
          />
          <span className="text-sm font-semibold text-sky-600 dark:text-sky-400">٪</span>
        </div>
        <span className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          {label}
        </span>
        {sublabel && (
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-num">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
