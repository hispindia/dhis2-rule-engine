// d2:floor(number) - rounds the input argument down to the nearest whole number.
export default function floor([value]) {
  return value === null ? null : Math.floor(value);
}
