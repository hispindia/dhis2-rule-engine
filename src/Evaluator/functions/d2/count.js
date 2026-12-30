// d2:count(sourcefield) - counts the number of values entered for the source field
// (across the events in the enrollment). The values come from the variable's
// candidates / event history, see README.
export default function count(args, context) {
  return context.getCandidates(0).length;
}
