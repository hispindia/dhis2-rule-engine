import { parseDate, daysBetween } from "../../dates.js";

// d2:weeksBetween(date, date) - number of full weeks between the two dates.
export default function weeksBetween([start, end]) {
  const a = parseDate(start);
  const b = parseDate(end);

  if (!a || !b) {
    return null;
  }

  return Math.trunc(daysBetween(a, b) / 7);
}
