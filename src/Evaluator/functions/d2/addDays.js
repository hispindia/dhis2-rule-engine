import { parseDate, addDays as add } from "../../dates.js";

// d2:addDays(date, number) - the date plus the given number of days ('yyyy-MM-dd').
export default function addDays([date, days]) {
  const parsed = parseDate(date);

  if (!parsed) {
    return null;
  }

  return add(parsed, days === null || days === undefined ? 0 : Math.trunc(days));
}
