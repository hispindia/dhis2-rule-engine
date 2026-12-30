//
// Date helpers. Dates are handled as calendar dates in UTC so results do not
// depend on the time zone of the device.
//

const DATE_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/;

// Parses 'yyyy-MM-dd' or 'yyyy-MM-dd hh:mm[:ss]' (optionally with a zone).
// Returns { year, month, day, hour, minute, second, time } or null.
export function parseDate(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    value = value.toISOString();
  }

  if (typeof value !== "string") {
    return null;
  }

  const match = DATE_PATTERN.exec(value.trim());

  if (!match) {
    return null;
  }

  const [, y, mo, d, h, mi, s, zone] = match;
  const year = Number(y);
  const month = Number(mo);
  const day = Number(d);
  const hour = h === undefined ? 0 : Number(h);
  const minute = mi === undefined ? 0 : Number(mi);
  const second = s === undefined ? 0 : Number(s);

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 60) {
    return null;
  }

  let time = Date.UTC(year, month - 1, day, hour, minute, second);
  const check = new Date(time);

  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }

  if (zone && zone !== "Z") {
    const sign = zone[0] === "-" ? -1 : 1;
    const digits = zone.slice(1).replace(":", "");
    const offset = sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2)));
    time -= offset * 60000;
  }

  return { year, month, day, hour, minute, second, time, hasTime: h !== undefined };
}

export function formatDate(date) {
  const pad = n => String(n).padStart(2, "0");
  return `${String(date.getUTCFullYear()).padStart(4, "0")}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function todayString() {
  return formatDate(new Date());
}

const DAY_MS = 86400000;

export function daysBetween(start, end) {
  const a = Date.UTC(start.year, start.month - 1, start.day);
  const b = Date.UTC(end.year, end.month - 1, end.day);
  return Math.round((b - a) / DAY_MS);
}

// Number of full months/years, like java.time Period / ChronoUnit.
export function monthsBetween(start, end) {
  let months = (end.year - start.year) * 12 + (end.month - start.month);

  if (months > 0 && end.day < start.day) {
    months -= 1;
  } else if (months < 0 && end.day > start.day) {
    months += 1;
  }

  return months;
}

export function yearsBetween(start, end) {
  return Math.trunc(monthsBetween(start, end) / 12);
}

export function addDays(date, days) {
  const time = Date.UTC(date.year, date.month - 1, date.day) + days * DAY_MS;
  return formatDate(new Date(time));
}
