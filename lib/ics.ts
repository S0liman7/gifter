/**
 * A yearly birthday reminder as an iCalendar (.ics) file, made in the browser and
 * downloaded: nothing is sent anywhere. Follows RFC 5545: CRLF line ends, lines folded at
 * 75 bytes, text escaped, and an all-day event that repeats every year with an alarm.
 */

export type BirthdayReminder = {
  /** Event title, such as "Sara's birthday". */
  title: string;
  /** Extra text for the event. */
  description?: string;
  /** 1–12 */
  month: number;
  /** 1–31 */
  day: number;
  /** Days before the birthday that the calendar reminds you (to buy the gift). */
  alertDaysBefore?: number;
  /** "Today", for tests. */
  now?: Date;
  /** Unique id, for tests. */
  uid?: string;
};

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isValidBirthday(month: number, day: number): boolean {
  return Number.isInteger(month) && Number.isInteger(day) && month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN_MONTH[month - 1]!;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Escapes text for SUMMARY and DESCRIPTION. */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** Folds a content line at 75 bytes (UTF-8), never inside a character. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

function dateValue(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;
}

function stamp(date: Date): string {
  return `${dateValue(date)}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

/** The next time the birthday falls on or after today. 29 February uses the last day of February. */
export function nextBirthday(month: number, day: number, now: Date): Date {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  for (let year = now.getFullYear(); year < now.getFullYear() + 9; year++) {
    const leapDay = month === 2 && day === 29;
    const actualDay = leapDay && !isLeapYear(year) ? 28 : day;
    const date = new Date(Date.UTC(year, month - 1, actualDay));
    if (date.getTime() >= today) return date;
  }
  return new Date(Date.UTC(now.getFullYear() + 1, month - 1, day));
}

function randomUid(): string {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** The whole .ics file. */
export function birthdayIcs(reminder: BirthdayReminder): string {
  const { title, description, month, day } = reminder;
  if (!isValidBirthday(month, day)) throw new Error("Not a real date");
  const now = reminder.now ?? new Date();
  const start = nextBirthday(month, day, now);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const alert = Math.max(0, Math.round(reminder.alertDaysBefore ?? 7));
  // 29 February: repeat on the last day of February, so it still comes up in other years.
  const rule = month === 2 && day === 29 ? "RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1" : "RRULE:FREQ=YEARLY";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gifter//Birthday reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${reminder.uid ?? randomUid()}@gifter`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART;VALUE=DATE:${dateValue(start)}`,
    `DTEND;VALUE=DATE:${dateValue(end)}`,
    rule,
    `SUMMARY:${escapeText(title)}`,
    ...(description ? [`DESCRIPTION:${escapeText(description)}`] : []),
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(title)}`,
    `TRIGGER:-P${alert}D`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
