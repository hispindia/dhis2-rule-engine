import { parseDate, daysBetween as days } from "../../dates.js";

// d2:daysBetween(date, date) - days from the first date to the second date.
// Positive when the first date is before the second, negative otherwise.
export default function daysBetween([start, end]) {
  const a = parseDate(start);
  const b = parseDate(end);

  if (!a || !b) {
    return null;
  }

  return days(a, b);
}
