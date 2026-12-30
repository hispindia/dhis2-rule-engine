import { toText } from "../../values.js";

// d2:split(text, delimiter, element-num) - splits the text by the delimiter and
// returns the nth element (0 is the first), or '' when out of range.
export default function split([input, delimiter, index]) {
  if (input === null || input === undefined || delimiter === null || delimiter === undefined) {
    return "";
  }

  const parts = toText(input).split(toText(delimiter));

  // Trailing empty parts are dropped, like Java's String.split.
  while (parts.length > 0 && parts[parts.length - 1] === "") {
    parts.pop();
  }

  const position = index === null || index === undefined ? -1 : Math.trunc(index);

  return position < 0 || position >= parts.length ? "" : parts[position];
}
