import { parseDate, monthsBetween as months } from "../../dates.js";

// d2:monthsBetween(date, date) - number of full months between the two dates.
export default function monthsBetween([start, end]) {
  const a = parseDate(start);
  const b = parseDate(end);

  if (!a || !b) {
    return null;
  }

  return months(a, b);
}
