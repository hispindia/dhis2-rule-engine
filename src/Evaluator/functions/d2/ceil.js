// d2:ceil(number) - rounds the input argument up to the nearest whole number.
export default function ceil([value]) {
  return value === null ? null : Math.ceil(value);
}
