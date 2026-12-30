// d2:lastEventDate(sourcefield) - the event date when the data element was entered
// in the previous event, or null.
export default function lastEventDate(args, context) {
  return context.getEventDate(0);
}
