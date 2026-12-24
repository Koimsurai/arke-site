import type { Locale } from '@/i18n/locales';

const two = (n: number) => String(n).padStart(2, '0');

/** Making one is slow, and the lists write a lot of numbers. */
const formats = new Map<string, Intl.NumberFormat>();

function numbers(locale: Locale, digits: number, useGrouping: boolean): Intl.NumberFormat {
  const key = `${locale}${digits}${useGrouping}`;
  const format =
    formats.get(key) ??
    new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping });
  formats.set(key, format);
  return format;
}

/** "20,000", which is "20.000" in German. Spanish has a point in Spain and a comma in Mexico; a space is right in both. */
export function formatCount(n: number, locale: Locale): string {
  const text = numbers(locale, 0, true).format(n);
  return locale === 'es' ? text.replaceAll('.', '\u00a0') : text;
}

/** Seconds, to a tenth. */
export const formatSeconds = (n: number, locale: Locale): string => numbers(locale, 1, false).format(n);

export function formatSize(bytes: number, locale: Locale): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${numbers(locale, value < 10 || unit === 2 ? 1 : 0, false).format(value)} ${units[unit]}`;
}

const DAY = 864e5;
/** "today" and "yesterday", and how other days are written. */
const words = new Map<string, string>();
const days = new Map<string, Intl.DateTimeFormat>();

/** The visitor's own time. Dates of files are read as UTC everywhere. */
export const localNow = (): number => Date.now() - new Date().getTimezoneOffset() * 60_000;

/** As the lists of Arke show it: "Yesterday 11:40", then the day alone, and the year once it is another one. */
export function formatTime(time: number, locale: Locale, now = localNow()): string {
  const at = new Date(time);
  const ago = Math.floor(now / DAY) - Math.floor(time / DAY);
  if (ago === 0 || ago === 1) {
    const key = `${locale}${ago}`;
    const day = words.get(key) ?? new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-ago, 'day');
    words.set(key, day);
    return `${day.charAt(0).toLocaleUpperCase(locale)}${day.slice(1)} ${two(at.getUTCHours())}:${two(at.getUTCMinutes())}`;
  }
  const year = at.getUTCFullYear() === new Date(now).getUTCFullYear() ? undefined : 'numeric';
  const key = `${locale}${year}`;
  const format =
    days.get(key) ?? new Intl.DateTimeFormat(locale, { year, month: 'short', day: 'numeric', timeZone: 'UTC' });
  days.set(key, format);
  const text = format.format(at);
  return locale.startsWith('zh') ? text.replace(/\d+/g, ' $& ').trim() : text;
}

/** A date such as `2026-12-22` for a text, where 12/11 could be two different days. */
export const formatDay = (date: string, locale: Locale): string =>
  locale.startsWith('zh')
    ? date.split('-').map(Number).join('/')
    : new Date(date).toLocaleDateString(locale, { dateStyle: 'medium', timeZone: 'UTC' });

/** A number for a text: how it is written, and what decides between "1 item" and "2 items". */
export const counted = (count: number, locale: Locale) => ({ count, total: formatCount(count, locale) });

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeHtml = (text: string): string => text.replace(/[&<>"]/g, (c) => ENTITIES[c]);
