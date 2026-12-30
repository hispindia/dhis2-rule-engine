import { parseDate } from "../../dates.js";

// d2:minutesBetween(datetime, datetime) - minutes from the first date/time to the
// second ('yyyy-MM-dd hh:mm'). Positive when the first is before the second.
export default function minutesBetween([start, end]) {
  const a = parseDate(start);
  const b = parseDate(end);

  if (!a || !b) {
    return null;
  }

  return Math.trunc((b.time - a.time) / 1000) / 60;
}
