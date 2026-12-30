// d2:zing(number) - zero if the value is negative, otherwise the value itself.
export default function zing([value]) {
  return value !== null && value < 0 ? 0 : value;
}
