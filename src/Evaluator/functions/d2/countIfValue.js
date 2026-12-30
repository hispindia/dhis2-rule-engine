import { toText } from "../../values.js";

// d2:countIfValue(sourcefield, text) - counts the values of the source field that
// match the second argument.
export default function countIfValue([, sample], context) {
  if (sample === null || sample === undefined) {
    return 0;
  }

  const expected = toText(sample);

  return context.getCandidates(0).filter(value => toText(value) === expected).length;
}
