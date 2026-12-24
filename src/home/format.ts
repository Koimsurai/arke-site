import type { Locale } from '@/i18n/locales';

const two = (n: number) => String(n).padStart(2, '0');

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value < 10 || unit === 2 ? 1 : 0)} ${units[unit]}`;
}

/** The way File Explorer shows a date on a Windows in that language. */
export function formatTime(time: number, locale: Locale): string {
  const d = new Date(time);
  const [year, month, day] = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
  const [hours, minutes] = [d.getUTCHours(), two(d.getUTCMinutes())];
  if (locale !== 'en') return `${year}/${month}/${day} ${two(hours)}:${minutes}`;
  return `${month}/${day}/${year} ${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

const DAY = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

/** A date such as `2026-12-22` for a text, where 12/11 could be two different days. */
export const formatDay = (date: string, locale: Locale): string =>
  locale === 'en' ? DAY.format(new Date(date)) : date.split('-').map(Number).join('/');

export const formatCount = (n: number): string => n.toLocaleString('en-US');

/** A number for a text: how it is written, and what decides between "1 item" and "2 items". */
export const counted = (count: number) => ({ count, total: formatCount(count) });

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeHtml = (text: string): string => text.replace(/[&<>"]/g, (c) => ENTITIES[c]);
