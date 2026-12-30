import { toText } from "../../values.js";

// d2:right(text, num-chars) - the right part of a text, num-chars from the last character.
export default function right([input, length]) {
  if (input === null || length === null || length === undefined) {
    return "";
  }

  const text = toText(input);
  const count = Math.max(0, Math.trunc(length));

  return text.substring(Math.max(0, text.length - count));
}
