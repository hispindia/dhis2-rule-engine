// d2:maxValue(sourcefield) - maximum value of the data element across the entire
// enrollment, or null when there is no value.
export default function maxValue(args, context) {
  const numbers = context.getCandidates(0)
    .map(Number)
    .filter(number => !Number.isNaN(number));

  return numbers.length === 0 ? null : Math.max(...numbers);
}
