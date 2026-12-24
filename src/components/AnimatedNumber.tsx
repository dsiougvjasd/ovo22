import { useEffect, useRef, useState } from 'react';
import { formatNumberFa, toFaDigits } from '../utils/persian';

interface AnimatedNumberProps {
  value: number;
  formatter?: (val: number) => string;
  suffix?: string;
  className?: string;
}

export function AnimatedNumber({
  value,
  formatter = formatNumberFa,
  suffix = '',
  className = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const duration = 480;
    const startTime = performance.now();
    let frame = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // easeOutExpo settling curve
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = start + (end - start) * eased;
      setDisplay(next);
      if (t < 1) {
        frame = requestAnimationFrame(step);
      } else {
        prevRef.current = end;
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className={`font-num tabular-nums ${className}`}>
      {formatter(display)}
      {suffix ? ` ${toFaDigits(suffix)}` : ''}
    </span>
  );
}
