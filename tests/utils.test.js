import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatClockParts,
  formatFullDate,
  formatMonthYear,
  formatShortDay,
  getCalendarGrid,
  getGreeting,
  getTimeZoneParts,
} from '../src/utils/formatDate.js';
import { formatUpdatedAgo, timeAgo } from '../src/utils/timeAgo.js';

test('getTimeZoneParts converts UTC to Asia/Karachi (UTC+5)', () => {
  // 2026-12-02 20:30:15 UTC -> 2026-12-03 01:30:15 PKT
  const date = new Date('2026-12-02T20:30:15.000Z');
  const parts = getTimeZoneParts(date, 'Asia/Karachi');
  assert.equal(parts.year, 2026);
  assert.equal(parts.month, 12);
  assert.equal(parts.day, 3);
  assert.equal(parts.hour, 1);
  assert.equal(parts.minute, 30);
  assert.equal(parts.second, 15);
  assert.equal(parts.dateKey, '2026-12-03');
});

test('formatClockParts supports 12-hour and 24-hour formatting', () => {
  const afternoon = { hour: 15, minute: 4, second: 9 };
  assert.deepEqual(formatClockParts(afternoon, false), {
    main: '03:04',
    seconds: '09',
    period: 'PM',
  });
  assert.deepEqual(formatClockParts(afternoon, true), {
    main: '15:04',
    seconds: '09',
    period: '',
  });

  const midnight = { hour: 0, minute: 5, second: 0 };
  assert.deepEqual(formatClockParts(midnight, false), {
    main: '12:05',
    seconds: '00',
    period: 'AM',
  });
});

test('getGreeting returns appropriate greeting for hour of day', () => {
  assert.equal(getGreeting(6), 'Good morning');
  assert.equal(getGreeting(13), 'Good afternoon');
  assert.equal(getGreeting(18), 'Good evening');
  assert.equal(getGreeting(23), 'Good night');
  assert.equal(getGreeting(3), 'Good night');
});

test('formatFullDate, formatMonthYear, and formatShortDay format dates cleanly', () => {
  const date = new Date('2026-12-02T10:00:00.000Z');
  assert.match(formatFullDate(date), /2026/);
  assert.match(formatFullDate(date), /December/);
  assert.equal(formatMonthYear(date), 'December 2026');
  assert.equal(formatShortDay('2026-12-02'), 'Wed');
  assert.equal(formatShortDay('invalid'), '');
});

test('getCalendarGrid produces 35 or 42 cells starting Monday with correct current month days', () => {
  // Dec 2026 starts on Tuesday (1 leading day from Nov: 30) and has 31 days
  const grid = getCalendarGrid(2026, 12);
  assert.equal(grid.length, 35);
  assert.equal(grid[0].day, 30);
  assert.equal(grid[0].isCurrentMonth, false);
  assert.equal(grid[1].day, 1);
  assert.equal(grid[1].isCurrentMonth, true);
  const currentDays = grid.filter((c) => c.isCurrentMonth);
  assert.equal(currentDays.length, 31);
});

test('timeAgo returns relative labels across seconds, minutes, hours, days, and older dates', () => {
  const now = Date.UTC(2026, 11, 2, 12, 0, 0);
  assert.equal(timeAgo(now - 15 * 1000, now), 'Just now');
  assert.equal(timeAgo(now - 5 * 60 * 1000, now), '5 min ago');
  assert.equal(timeAgo(now - 3 * 60 * 60 * 1000, now), '3 hr ago');
  assert.equal(timeAgo(now - 2 * 24 * 60 * 60 * 1000, now), '2d ago');
  assert.equal(timeAgo(new Date(now - 14 * 24 * 60 * 60 * 1000).toISOString(), now), 'Nov 18');
  assert.equal(timeAgo('', now), '');
});

test('formatUpdatedAgo formats cache freshness labels', () => {
  const now = Date.UTC(2026, 11, 2, 12, 0, 0);
  assert.equal(formatUpdatedAgo(now - 10 * 1000, now), 'Updated just now');
  assert.equal(formatUpdatedAgo(now - 8 * 60 * 1000, now), 'Updated 8 min ago');
  assert.equal(formatUpdatedAgo(null, now), '');
});
