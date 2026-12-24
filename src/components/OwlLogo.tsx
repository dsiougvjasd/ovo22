import { useState } from 'react';

interface OwlLogoProps {
  className?: string;
}

export function OwlLogo({ className = 'h-9 w-9' }: OwlLogoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-white p-0.5 shadow-sm ring-1 ring-slate-900/10 dark:ring-white/25 ${className}`}
    >
      {!failed ? (
        <img
          src="/assets/aistudio/51INdxOJXyL_45f9660f.jpg"
          alt="لوگوی ovo"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="text-xs font-extrabold text-amber-700" dir="ltr">
          ovo
        </span>
      )}
    </div>
  );
}
