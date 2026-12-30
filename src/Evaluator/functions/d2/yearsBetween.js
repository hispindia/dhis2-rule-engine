import { parseDate, yearsBetween as years } from "../../dates.js";

// d2:yearsBetween(date, date) - number of full years between the two dates.
export default function yearsBetween([start, end]) {
  const a = parseDate(start);
  const b = parseDate(end);

  if (!a || !b) {
    return null;
  }

  return years(a, b);
}
