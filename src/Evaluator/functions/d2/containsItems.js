import { toText } from "../../values.js";

// d2:containsItems(text, text, ...) - the first argument is a comma-separated list;
// true if every following item exactly matches one element. Case-sensitive.
export default function containsItems([pattern, ...items]) {
  if (pattern === null || pattern === undefined || items.length === 0) {
    return false;
  }

  const elements = toText(pattern).split(",");

  return items.every(item =>
    item !== null && item !== undefined && elements.includes(toText(item))
  );
}
