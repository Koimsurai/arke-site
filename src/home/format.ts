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

interface Moment {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: string;
}

const clock = ({ hours, minutes }: Moment) => `${two(hours)}:${minutes}`;
const twelve = ({ hours, minutes }: Moment) => `${hours % 12 || 12}:${minutes}`;
const inChinese = (at: Moment) => `${at.year}/${at.month}/${at.day} ${clock(at)}`;
const withSlashes = (at: Moment) => `${two(at.day)}/${two(at.month)}/${at.year} ${clock(at)}`;
const withPoints = (at: Moment) => `${two(at.day)}.${two(at.month)}.${at.year} ${clock(at)}`;

const TIMES: Record<Locale, (at: Moment) => string> = {
  en: (at) => `${at.month}/${at.day}/${at.year} ${twelve(at)} ${at.hours < 12 ? 'AM' : 'PM'}`,
  'zh-TW': inChinese,
  'zh-CN': inChinese,
  ja: (at) => `${at.year}/${two(at.month)}/${two(at.day)} ${at.hours}:${at.minutes}`,
  ko: (at) => `${at.year}-${two(at.month)}-${two(at.day)} ${at.hours < 12 ? '오전' : '오후'} ${twelve(at)}`,
  de: withPoints,
  fr: withSlashes,
  es: withSlashes,
  'pt-BR': withSlashes,
  ru: withPoints,
};

/** The way File Explorer shows a date on a Windows in that language. */
export function formatTime(time: number, locale: Locale): string {
  const d = new Date(time);
  return TIMES[locale]({
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hours: d.getUTCHours(),
    minutes: two(d.getUTCMinutes()),
  });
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
