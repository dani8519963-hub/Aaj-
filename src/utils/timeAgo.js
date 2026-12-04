export function timeAgo(input, now = Date.now()) {
  if (input === null || input === undefined || input === '') return '';

  const timestamp = input instanceof Date ? input.getTime() : typeof input === 'number' ? input : Date.parse(input);
  if (Number.isNaN(timestamp)) return '';

  const diffMs = Math.max(0, now - timestamp);
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) {
    return 'Just now';
  }

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `${diffMin} min ago`;
  }

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return `${diffHours} hr ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  const date = new Date(timestamp);
  const currentYear = new Date(now).getUTCFullYear();
  const sameYear = date.getUTCFullYear() === currentYear;

  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
}

export function formatUpdatedAgo(timestamp, now = Date.now()) {
  if (!timestamp) return '';
  const rel = timeAgo(timestamp, now);
  if (!rel) return '';
  return rel === 'Just now' ? 'Updated just now' : `Updated ${rel}`;
}
