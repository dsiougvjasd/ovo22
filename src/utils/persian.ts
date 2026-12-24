export const WEEK_DAYS_FA = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
] as const;

export const WEEK_DAYS_SHORT_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'] as const;

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

export function formatNumberFa(value: number): string {
  try {
    return new Intl.NumberFormat('fa-IR').format(Math.round(value));
  } catch {
    return toFaDigits(Math.round(value).toLocaleString('en-US'));
  }
}

export function formatToman(value: number): string {
  return `${formatNumberFa(value)} تومان`;
}

export function formatCompactToman(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 1_000_000) {
    const num = (abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1);
    return `${sign}${toFaDigits(num)} م`;
  }
  if (abs >= 1_000) {
    return `${sign}${toFaDigits(Math.round(abs / 1_000))} هـ`;
  }
  return `${sign}${formatNumberFa(abs)}`;
}

export function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function getTodayISO(): string {
  return toLocalISODate(new Date());
}

/**
 * Returns Iranian week index: شنبه = 0, یکشنبه = 1, ..., جمعه = 6
 */
export function getIranWeekDayIndex(date: Date = new Date()): number {
  return (date.getDay() + 1) % 7;
}

export interface WeekDayInfo {
  index: number; // 0=شنبه ... 6=جمعه
  name: string;
  shortName: string;
  iso: string;
  dayNumberFa: string;
  fullLabel: string;
  isToday: boolean;
}

/**
 * Returns the 7 days (شنبه تا جمعه) for the week containing `baseDate` offset by `weekOffset` weeks.
 */
export function getWeekDays(weekOffset = 0): WeekDayInfo[] {
  const today = new Date();
  const todayISO = toLocalISODate(today);
  const currentIdx = getIranWeekDayIndex(today);
  const saturday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - currentIdx + weekOffset * 7, 12);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(saturday.getFullYear(), saturday.getMonth(), saturday.getDate() + i, 12);
    const iso = toLocalISODate(d);
    let dayNumberFa = toFaDigits(d.getDate());
    let fullLabel = `${WEEK_DAYS_FA[i]} ${iso}`;
    try {
      dayNumberFa = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric' }).format(d);
      fullLabel = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(d);
    } catch {
      // Fallback kept
    }
    return {
      index: i,
      name: WEEK_DAYS_FA[i],
      shortName: WEEK_DAYS_SHORT_FA[i],
      iso,
      dayNumberFa,
      fullLabel,
      isToday: iso === todayISO,
    };
  });
}

export function formatPersianDate(iso: string): string {
  const d = parseISODate(iso);
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return toFaDigits(iso);
  }
}

export function formatPersianShortDate(iso: string): string {
  const d = parseISODate(iso);
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
      month: 'short',
    }).format(d);
  } catch {
    return toFaDigits(iso);
  }
}

export function formatPersianFullToday(): string {
  const d = new Date();
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return toFaDigits(toLocalISODate(d));
  }
}

export function formatTimeRelativeFa(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const diffMin = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMin < 1) return 'همین الان';
  if (diffMin < 60) return `${formatNumberFa(diffMin)} دقیقه پیش`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${formatNumberFa(diffHr)} ساعت پیش`;
  const diffDays = Math.floor(diffHr / 24);
  return `${formatNumberFa(diffDays)} روز پیش`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const d = parseISODate(baseISO);
  d.setDate(d.getDate() + days);
  return toLocalISODate(d);
}

export function daysUntil(targetISO: string): number {
  const today = parseISODate(getTodayISO()).getTime();
  const target = parseISODate(targetISO).getTime();
  return Math.round((target - today) / 86_400_000);
}

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const TASK_CATEGORIES = ['کار', 'سلامت', 'مطالعه', 'شخصی', 'خانه', 'مالی'] as const;

export const EXPENSE_CATEGORIES = [
  'خوراک',
  'حمل‌ونقل',
  'خرید',
  'قبوض و اجاره',
  'سرگرمی',
  'سلامت',
  'سایر',
] as const;

export const INCOME_CATEGORIES = [
  'حقوق',
  'پروژه آزاد',
  'سرمایه‌گذاری',
  'پاداش',
  'فروش',
  'سایر',
] as const;

export const GOAL_CATEGORIES = ['حرفه‌ای', 'مالی', 'سلامت', 'یادگیری', 'شخصی'] as const;

export const PRIORITY_LABELS: Record<'high' | 'medium' | 'low', string> = {
  high: 'فوری',
  medium: 'متوسط',
  low: 'عادی',
};

export const REPEAT_LABELS: Record<'once' | 'daily' | 'weekly', string> = {
  once: 'یک‌بار',
  daily: 'روزانه',
  weekly: 'هفتگی',
};
