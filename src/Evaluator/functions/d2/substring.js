import { toText } from "../../values.js";

// d2:substring(text, start-char-num, end-char-num) - characters from start (inclusive)
// to end (exclusive), zero based: d2:substring('ABCD', 1, 3) = 'BC'.
export default function substring([input, start, end]) {
  if (input === null || input === undefined) {
    return "";
  }

  const text = toText(input);
  const from = start === null || start === undefined ? 0 : Math.max(0, Math.trunc(start));
  const to = end === null || end === undefined ? text.length : Math.min(text.length, Math.trunc(end));

  return to <= from ? "" : text.substring(from, to);
}
