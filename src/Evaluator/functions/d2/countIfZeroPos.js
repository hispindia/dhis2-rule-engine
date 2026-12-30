// d2:countIfZeroPos(sourcefield) - counts the values of the source field that are
// zero or positive.
export default function countIfZeroPos(args, context) {
  return context.getCandidates(0).filter(value => {
    const number = Number(value);
    return value !== null && value !== "" && !Number.isNaN(number) && number >= 0;
  }).length;
}
