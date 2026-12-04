const DEFAULT_TIMEZONE = 'Asia/Karachi';

export function getTimeZoneParts(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      parts[part.type] = part.value;
    }
  }

  const rawHour = Number(parts.hour);
  const hour = rawHour === 24 ? 0 : rawHour;
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);

  return {
    year,
    month,
    day,
    hour,
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: parts.weekday,
    dateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
}

export function formatFullDate(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-PK', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

export function formatMonthYear(date = new Date(), timeZone = DEFAULT_TIMEZONE) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-PK', {
    timeZone,
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatShortDay(dateString) {
  if (!dateString || typeof dateString !== 'string') return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
  if (match) {
    const utcDate = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
    }).format(utcDate);
  }
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: DEFAULT_TIMEZONE,
    weekday: 'short',
  }).format(d);
}

export function formatClockParts(parts, use24Hour = false) {
  const { hour, minute, second } = parts;
  const mm = String(minute).padStart(2, '0');
  const ss = String(second).padStart(2, '0');

  if (use24Hour) {
    return {
      main: `${String(hour).padStart(2, '0')}:${mm}`,
      seconds: ss,
      period: '',
    };
  }

  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return {
    main: `${String(hour12).padStart(2, '0')}:${mm}`,
    seconds: ss,
    period,
  };
}

export function getGreeting(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

export function getCalendarGrid(year, month) {
  // month is 1-indexed (1..12); grid starts on Monday
  const firstDayOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const jsDay = firstDayOfMonth.getUTCDay(); // 0=Sun..6=Sat
  const leadingEmpty = (jsDay + 6) % 7; // Convert to Mon=0..Sun=6
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const daysInPrevMonth = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();

  const cells = [];
  for (let i = leadingEmpty - 1; i >= 0; i--) {
    cells.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      key: `prev-${daysInPrevMonth - i}`,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      day,
      isCurrentMonth: true,
      key: `cur-${year}-${month}-${day}`,
    });
  }

  const totalCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalCells) {
    cells.push({
      day: nextDay,
      isCurrentMonth: false,
      key: `next-${nextDay}`,
    });
    nextDay += 1;
  }

  return cells;
}
