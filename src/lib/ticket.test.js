import { expect, test } from 'bun:test';
import { parseTicket, priceCents, formatPrice, formatDuration, minutesLeft, minutesAgo } from './ticket.js';

const now = new Date('2026-12-09T10:00:00Z');

test('relative times resolve against now', () => {
  const t = parseTicket({ start: 'now', end: 'now+30m' }, now);
  expect(t.relative).toBe(true);
  expect(t.end - t.start).toBe(30 * 60000);
  expect(parseTicket({ start: 'now-1h', end: 'now' }, now).start - now).toBe(-3600000);
  const typed = Object.fromEntries(new URLSearchParams('start=now&end=now+30m'));
  expect(parseTicket(typed, now).end - now).toBe(30 * 60000);
});

test('absolute ISO times parse, invalid ones fail', () => {
  const t = parseTicket({ start: '2026-12-09T10:10:00Z', end: '2026-12-09T12:40:00Z' }, now);
  expect(t.relative).toBe(false);
  expect(parseTicket({ start: 'garbage', end: 'now' }, now)).toBeNull();
  expect(parseTicket({ start: 'now', end: 'now-5m' }, now)).toBeNull();
  expect(parseTicket({}, now)).toBeNull();
});

test('price is proportional, rounded to the cent', () => {
  expect(priceCents(5)).toBe(13);
  expect(priceCents(30)).toBe(80);
  expect(priceCents(240)).toBe(640);
  expect(formatPrice(80)).toBe('0,80 €');
});

test('durations and countdown', () => {
  expect(formatDuration(100)).toBe('1 h 40 min');
  expect(formatDuration(12)).toBe('12 min');
  expect(formatDuration(120)).toBe('2 h');
  const end = new Date(now.getTime() + 30500);
  expect(minutesLeft(end, now)).toBe(1);
  expect(minutesAgo(new Date(now.getTime() - 125 * 60000), now)).toBe(125);
});
