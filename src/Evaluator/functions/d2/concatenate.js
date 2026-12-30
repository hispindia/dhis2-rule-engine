import { toText } from "../../values.js";

// d2:concatenate(object, [, object, ...]) - joins all arguments into one string.
// Null arguments are skipped.
export default function concatenate(args) {
  return args
    .filter(value => value !== null && value !== undefined)
    .map(toText)
    .join("");
}
