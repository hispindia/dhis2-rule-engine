import { toText } from "../../values.js";

// d2:left(text, num-chars) - the left part of a text, num-chars from the first character.
export default function left([input, length]) {
  if (input === null || length === null || length === undefined) {
    return "";
  }

  const text = toText(input);
  const count = Math.max(0, Math.trunc(length));

  return text.substring(0, Math.min(text.length, count));
}
