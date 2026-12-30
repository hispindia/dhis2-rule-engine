import { toText } from "../../values.js";

// d2:contains(text, text, ...) - true if the first argument contains all of the
// following substrings. Case-sensitive.
export default function contains([pattern, ...substrings]) {
  if (pattern === null || pattern === undefined || substrings.length === 0) {
    return false;
  }

  const text = toText(pattern);

  return substrings.every(part =>
    part !== null && part !== undefined && text.includes(toText(part))
  );
}
