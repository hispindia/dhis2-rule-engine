// d2:hasValue(sourcefield) - true if the source field contains a value, false if no
// value is entered. The evaluator passes the raw (not defaulted) value, so a
// missing number that defaults to 0 still gives false.
export default function hasValue([value]) {
  return value !== null &&
         value !== undefined &&
         value !== "";
}
