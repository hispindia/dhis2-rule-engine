import { toText } from "../../values.js";

// d2:validatePattern(text, regex-pattern) - true if the input text is an exact
// match of the regular expression.
export default function validatePattern([input, pattern]) {
  if (input === null || input === undefined || pattern === null || pattern === undefined) {
    return false;
  }

  try {
    const regex = new RegExp(`^(?:${toText(pattern)})$`);
    return regex.test(toText(input));
  } catch (error) {
    return false;
  }
}
