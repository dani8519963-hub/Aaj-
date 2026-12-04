import { useEffect, useState } from 'react';
import {
  formatClockParts,
  formatFullDate,
  formatMonthYear,
  getGreeting,
  getTimeZoneParts,
} from '../utils/formatDate.js';
import { useOnline } from './useOnline.js';

export function useClock(use24Hour = false) {
  const { isVisible } = useOnline();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!isVisible) return undefined;

    setNow(new Date());
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible]);

  const parts = getTimeZoneParts(now);
  const clock = formatClockParts(parts, use24Hour);
  const fullDate = formatFullDate(now);
  const monthYear = formatMonthYear(now);
  const greeting = getGreeting(parts.hour);

  return {
    now,
    parts,
    clock,
    fullDate,
    monthYear,
    greeting,
    dateKey: parts.dateKey,
  };
}
