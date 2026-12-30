import { toText } from "../../values.js";

// d2:length(text) - the length of a string.
export default function length([input]) {
  return input === null || input === undefined ? 0 : toText(input).length;
}
