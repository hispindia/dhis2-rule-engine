// d2:zpvc(object, [, object, ...]) - number of numeric zero and positive values
// among the arguments.
export default function zpvc(args) {
  return args.filter(value => value !== null && value !== undefined && value !== "" && typeof value !== "boolean" && !Number.isNaN(Number(value)) && Number(value) >= 0).length;
}
