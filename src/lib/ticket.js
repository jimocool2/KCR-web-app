// Pure ticket / price logic. No DOM except the localStorage helpers at the bottom.

export const PRICE_CENTS_PER_HOUR = 150;
export const STEP_MIN = 5;
export const MAX_EXT_MIN = 240;
export const DEFAULT_EXT_MIN = 30;

// a space counts as '+': in a hand-typed URL query, '+' decodes to a space
const REL = /^now(?:([+ -])(\d+)([mh]))?$/;

/** Parse one time value: ISO string, "now", "now+30m", "now-1h". Returns { date, relative } or null. */
export function parseTime(value, now = new Date()) {
  if (!value) return null;
  const m = REL.exec(value.trim());
  if (m) {
    const mins = m[2] ? Number(m[2]) * (m[3] === 'h' ? 60 : 1) * (m[1] === '-' ? -1 : 1) : 0;
    return { date: new Date(now.getTime() + mins * 60000), relative: true };
  }
  const d = new Date(value);
  return isNaN(d) ? null : { date: d, relative: false };
}

/** From URLSearchParams-like {start, end} → { start, end, relative } or null if invalid. */
export function parseTicket(params, now = new Date()) {
  const s = parseTime(params.start, now);
  const e = parseTime(params.end, now);
  if (!s || !e || e.date <= s.date) return null;
  return { start: s.date, end: e.date, relative: s.relative || e.relative };
}

/** Absolute query params for a ticket (used to rewrite relative URLs and to navigate). */
export const ticketParams = (t) => ({ start: t.start.toISOString(), end: t.end.toISOString() });

export const ticketId = (t) => `${t.start.toISOString()}|${t.end.toISOString()}`;

/** Price in cents for an extension, proportional and rounded to the cent. */
export const priceCents = (minutes) => Math.round((minutes * PRICE_CENTS_PER_HOUR) / 60);

/** "0,80 €" */
export const formatPrice = (cents) => `${(cents / 100).toFixed(2).replace('.', ',')} €`;

/** "1 h 40 min", "12 min", "2 h" */
export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** "09:05" */
export const formatClock = (d) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

export const addMinutes = (d, min) => new Date(d.getTime() + min * 60000);

/** Whole minutes left (rounded up, so "1 min" shows until the very end). <= 0 means expired. */
export const minutesLeft = (end, now) => Math.ceil((end - now) / 60000);

/** Whole minutes since expiry (rounded down). */
export const minutesAgo = (end, now) => Math.floor((now - end) / 60000);

export const isExpired = (end, now) => now >= end;

/** Fraction of the parking time already used, 0..1, for the progress bar. */
export const progress = (start, end, now) =>
  Math.min(1, Math.max(0, (now - start) / (end - start)));

// --- persistence: total extra minutes paid per ticket ---
const key = (t) => `kcr:ext:${ticketId(t)}`;

export const getExtension = (t) => Number(localStorage.getItem(key(t))) || 0;

export function addExtension(t, minutes) {
  localStorage.setItem(key(t), String(getExtension(t) + minutes));
}

/** Ticket end including any paid extensions. */
export const effectiveEnd = (t) => addMinutes(t.end, getExtension(t));
